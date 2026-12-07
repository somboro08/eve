import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { sendResetPasswordEmail } from '@/lib/email'; // Assuming this function exists or will be created
import { getAppUrl } from '@/lib/app-url';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Always return a generic success message to prevent email enumeration attacks
    if (!user) {
      console.log(`Password reset requested for non-existent email: ${email}`);
      // Simulate email sending delay for consistency
      await new Promise(resolve => setTimeout(resolve, 2000));
      return NextResponse.json({ message: 'Si un compte avec cet e-mail existe, un lien de réinitialisation de mot de passe a été envoyé.' });
    }

    // Generate a secure, URL-safe token
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = await bcrypt.hash(rawToken, 10); // Hash token before storing

    // Set token expiry (e.g., 1 hour from now)
    const expiresAt = new Date(Date.now() + 3600 * 1000); // 1 hour

    // Invalidate any existing tokens for this user
    await prisma.passwordResetToken.deleteMany({
      where: { userId: user.id },
    });

    // Store the new hashed token
    await prisma.passwordResetToken.create({
      data: {
        token: hashedToken,
        userId: user.id,
        expiresAt: expiresAt,
      },
    });

    // Send email with the raw token (to be used in the reset link)
    const resetLink = `${getAppUrl()}/auth/reset-password?token=${encodeURIComponent(rawToken)}`;
    if (user.email) {
      await sendResetPasswordEmail(user.email, user.name || 'Utilisateur', resetLink);
    }

    return NextResponse.json({ message: 'Si un compte avec cet e-mail existe, un lien de réinitialisation de mot de passe a été envoyé.' });

  } catch (error) {
    console.error('Error in forgot password request:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur lors de la demande de réinitialisation de mot de passe' },
      { status: 500 }
    );
  }
}
