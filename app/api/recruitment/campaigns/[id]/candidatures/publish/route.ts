import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from '@/lib/prisma';
import { sendEmail, recruitmentEmailTemplates } from '@/lib/email';

// POST publish statuses and send emails
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: campaignId } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // 1. Fetch Campaign and its candidatures with emails
    const campaign = await prisma.recruitmentCampaign.findUnique({
      where: { id: campaignId },
      include: {
        user: { select: { name: true } },
        candidatures: {
          include: {
            user: { select: { name: true, email: true } },
            formResponse: true
          }
        }
      }
    });

    if (!campaign || campaign.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // 2. Identify candidatures to notify (those whose status is not PENDING)
    const candidaturesToNotify = campaign.candidatures.filter(cand => cand.status !== 'PENDING');

    const results = {
      sent: 0,
      failed: 0,
      total: candidaturesToNotify.length
    };

    // 3. Send emails
    for (const cand of candidaturesToNotify) {
      const email = cand.user?.email || (cand.formResponse.answers as any).email || (cand.formResponse.answers as any).mail;
      const name = cand.user?.name || (cand.formResponse.answers as any).name || (cand.formResponse.answers as any).nom || 'Candidat';

      if (email) {
        try {
          const emailOptions = recruitmentEmailTemplates.candidatureStatusUpdate({
            candidateName: name,
            campaignTitle: campaign.title,
            status: cand.status,
            reason: cand.statusReason || undefined
          });

          await sendEmail({
            to: email,
            subject: emailOptions.subject,
            html: emailOptions.html
          });
          results.sent++;
        } catch (error) {
          console.error(`Failed to send email to ${email}:`, error);
          results.failed++;
        }
      } else {
        results.failed++;
      }
    }

    // 4. Optionally update campaign status to reflect that statuses are published
    // We could add a 'publishedAt' field to Candidature in the future
    
    return NextResponse.json({ 
      success: true, 
      message: `${results.sent} emails envoyés, ${results.failed} échecs sur ${results.total} candidatures.`
    });
  } catch (error) {
    console.error('Error publishing candidature statuses:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
