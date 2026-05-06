import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcrypt';

export async function POST(request: NextRequest) {
  try {
    const { token, newPassword } = await request.json();

    if (!token || !newPassword) {
      return NextResponse.json({ error: 'Token et nouveau mot de passe sont requis' }, { status: 400 });
    }

    // Find the password reset token in the database
    const passwordResetToken = await prisma.passwordResetToken.findFirst({
      where: {
        expiresAt: {
          gte: new Date(), // Token is not expired
        },
      },
    });

    if (!passwordResetToken) {
      return NextResponse.json({ error: 'Jeton invalide ou expiré' }, { status: 400 });
    }

    // Compare the provided raw token with the hashed token from the database
    const isTokenValid = await bcrypt.compare(token, passwordResetToken.token);

    if (!isTokenValid) {
      return NextResponse.json({ error: 'Jeton invalide ou expiré' }, { status: 400 });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the user's password and delete the reset token
    await prisma.$transaction([
      prisma.user.update({
        where: { id: passwordResetToken.userId },
        data: { hashedPassword: hashedPassword },
      }),
      prisma.passwordResetToken.delete({
        where: { id: passwordResetToken.id },
      }),
    ]);

    return NextResponse.json({ message: 'Votre mot de passe a été réinitialisé avec succès.' }, { status: 200 });

  } catch (error) {
    console.error('Error in reset password request:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur lors de la réinitialisation du mot de passe' },
      { status: 500 }
    );
  }
}