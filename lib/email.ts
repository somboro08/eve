import nodemailer from 'nodemailer';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export async function sendEmail(options: EmailOptions) {
  try {
    const mailOptions = {
      from: `"EventFlow Pro" <${process.env.EMAIL_FROM || 'noreply@eventflow.com'}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

// Email template for password reset
export const sendResetPasswordEmail = async (
  to: string,
  name: string,
  resetLink: string
) => {
  const subject = 'Réinitialisation de votre mot de passe EventFlow Pro';
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Réinitialisation de votre mot de passe</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">🔒 Réinitialisation du mot de passe</h1>
        </div>
        
        <div style="padding: 30px; background: #f9fafb;">
          <h2>Bonjour ${name},</h2>
          
          <p>
            Nous avons reçu une demande de réinitialisation de mot de passe pour votre compte EventFlow Pro.
          </p>
          <p>
            Pour réinitialiser votre mot de passe, veuillez cliquer sur le lien ci-dessous :
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetLink}" 
               style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
              Réinitialiser mon mot de passe
            </a>
          </div>
          
          <p>
            Ce lien expirera dans une heure. Si vous n'avez pas demandé cette réinitialisation, veuillez ignorer cet e-mail.
          </p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
            <p style="font-size: 14px; color: #6b7280;">
              Cet email a été envoyé depuis EventFlow Pro. 
              Pour toute question, contactez-nous à support@eventflow.com
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  await sendEmail({
    to,
    subject,
    html,
  });
};

// Templates d'emails pour le recrutement
export const recruitmentEmailTemplates = {
  // Email envoyé à la cible (staff/sponsor/provider)
  requestReceived: (data: {
    recipientName: string;
    senderName: string;
    eventName: string;
    eventDate: string;
    message?: string;
    requestLink: string;
  }) => ({
    subject: `Nouvelle demande de recrutement pour ${data.eventName}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Nouvelle demande de recrutement</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">🎉 Nouvelle Opportunité !</h1>
          </div>
          
          <div style="padding: 30px; background: #f9fafb;">
            <h2>Bonjour ${data.recipientName},</h2>
            
            <p>
              <strong>${data.senderName}</strong> souhaite vous recruter pour l'événement 
              <strong>${data.eventName}</strong> qui aura lieu le ${data.eventDate}.
            </p>
            
            ${data.message ? `
            <div style="background: white; border-left: 4px solid #667eea; padding: 15px; margin: 20px 0;">
              <p style="margin: 0; font-style: italic;">"${data.message}"</p>
            </div>
            ` : ''}
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${data.requestLink}" 
                 style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                Voir la demande complète
              </a>
            </div>
            
            <p>Vous pouvez accepter ou refuser cette demande directement depuis votre tableau de bord.</p>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="font-size: 14px; color: #6b7280;">
                Cet email a été envoyé depuis EventFlow Pro. 
                Pour toute question, contactez-nous à support@eventflow.com
              </p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  // Email envoyé à l'organisateur quand la demande est acceptée
  requestAccepted: (data: {
    organizerName: string;
    targetName: string;
    targetType: string;
    eventName: string;
    eventLink: string;
  }) => ({
    subject: `✅ Demande de recrutement acceptée pour ${data.eventName}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Demande acceptée</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">🎉 Excellente nouvelle !</h1>
          </div>
          
          <div style="padding: 30px; background: #f9fafb;">
            <h2>Bonjour ${data.organizerName},</h2>
            
            <p>
              <strong>${data.targetName}</strong> a accepté votre demande de recrutement en tant que 
              <strong> ${data.targetType.toLowerCase()}</strong> pour l'événement 
              <strong>${data.eventName}</strong>.
            </p>
            
            <div style="background: #d1fae5; border: 1px solid #a7f3d0; border-radius: 6px; padding: 20px; margin: 20px 0;">
              <p style="margin: 0; color: #065f46; font-weight: bold;">
                🎯 Votre équipe s'agrandit ! Contactez rapidement ${data.targetName} pour planifier la suite.
              </p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${data.eventLink}" 
                 style="background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                Accéder à l'événement
              </a>
            </div>
            
            <p>Prochaines étapes recommandées :</p>
            <ul style="background: white; padding: 20px; border-radius: 6px;">
              <li>Contacter ${data.targetName} pour finaliser les détails</li>
              <li>Ajouter ses informations à votre planning</li>
              <li>Prévoir une réunion de briefing</li>
            </ul>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="font-size: 14px; color: #6b7280;">
                Cet email a été envoyé depuis EventFlow Pro. 
                Pour toute question, contactez-nous à support@eventflow.com
              </p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  // Email envoyé à l'organisateur quand la demande est refusée
  requestRejected: (data: {
    organizerName: string;
    targetName: string;
    targetType: string;
    eventName: string;
    reason?: string;
    searchLink: string;
  }) => ({
    subject: `❌ Demande de recrutement refusée pour ${data.eventName}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Demande refusée</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">Désolé...</h1>
          </div>
          
          <div style="padding: 30px; background: #f9fafb;">
            <h2>Bonjour ${data.organizerName},</h2>
            
            <p>
              <strong>${data.targetName}</strong> a refusé votre demande de recrutement en tant que 
              <strong> ${data.targetType.toLowerCase()}</strong> pour l'événement 
              <strong>${data.eventName}</strong>.
            </p>
            
            ${data.reason ? `
            <div style="background: #fee2e2; border: 1px solid #fecaca; border-radius: 6px; padding: 15px; margin: 20px 0;">
              <p style="margin: 0; color: #7f1d1d;">
                <strong>Raison :</strong> ${data.reason}
              </p>
            </div>
            ` : ''}
            
            <div style="background: #fef3c7; border: 1px solid #fde68a; border-radius: 6px; padding: 20px; margin: 20px 0;">
              <p style="margin: 0; color: #92400e; font-weight: bold;">
                💡 Ne vous découragez pas ! Continuez votre recherche pour trouver le profil parfait.
              </p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${data.searchLink}" 
                 style="background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                Trouver d'autres profils
              </a>
            </div>
            
            <p>Conseils pour vos prochaines demandes :</p>
            <ul style="background: white; padding: 20px; border-radius: 6px;">
              <li>Personnalisez votre message pour chaque profil</li>
              <li>Présentez clairement les avantages de votre événement</li>
              <li>Soyez flexible sur les conditions si possible</li>
            </ul>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="font-size: 14px; color: #6b7280;">
                Cet email a été envoyé depuis EventFlow Pro. 
                Pour toute question, contactez-nous à support@eventflow.com
              </p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  // Email envoyé au candidat quand le statut de sa candidature change
  candidatureStatusUpdate: (data: {
    candidateName: string;
    campaignTitle: string;
    status: string; // 'ACCEPTED', 'REJECTED', 'SHORTLISTED'
    reason?: string;
    campaignLink?: string;
  }) => {
    const isAccepted = data.status === 'ACCEPTED';
    const isShortlisted = data.status === 'SHORTLISTED';
    
    let title = 'Mise à jour de votre candidature';
    let colorStart = '#6b7280';
    let colorEnd = '#4b5563';
    let emoji = '📋';

    if (isAccepted) {
      title = 'Félicitations ! Votre candidature est acceptée';
      colorStart = '#10b981';
      colorEnd = '#059669';
      emoji = '🎉';
    } else if (isShortlisted) {
      title = 'Bonne nouvelle ! Votre candidature progresse';
      colorStart = '#3b82f6';
      colorEnd = '#2563eb';
      emoji = '✨';
    } else if (data.status === 'REJECTED') {
      title = 'Information concernant votre candidature';
      colorStart = '#ef4444';
      colorEnd = '#dc2626';
      emoji = '📩';
    }

    return {
      subject: `${emoji} ${title} - ${data.campaignTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
          </head>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, ${colorStart} 0%, ${colorEnd} 100%); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0;">${emoji} ${title}</h1>
            </div>
            
            <div style="padding: 30px; background: #f9fafb;">
              <h2>Bonjour ${data.candidateName},</h2>
              
              <p>
                Nous vous remercions de l'intérêt porté à la campagne : <strong>${data.campaignTitle}</strong>.
              </p>
              
              <div style="background: white; border-radius: 8px; padding: 20px; border: 1px solid #e5e7eb; margin: 20px 0;">
                <p style="margin: 0; font-size: 16px;">
                  Statut actuel : <strong style="color: ${colorStart};">${data.status}</strong>
                </p>
                ${data.reason ? `
                  <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #f3f4f6;">
                    <p style="margin: 0; color: #4b5563; font-style: italic;">
                      "${data.reason}"
                    </p>
                  </div>
                ` : ''}
              </div>

              ${isAccepted ? `
                <p>Nous sommes ravis de vous accueillir ! Un membre de notre équipe vous contactera très prochainement pour les détails logistiques.</p>
              ` : isShortlisted ? `
                <p>Votre profil a retenu toute notre attention. Vous êtes désormais dans notre liste courte pour la suite du processus de sélection.</p>
              ` : `
                <p>Malgré la qualité de votre profil, nous avons décidé de ne pas retenir votre candidature pour le moment. Nous vous souhaitons beaucoup de succès dans vos futurs projets.</p>
              `}
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center;">
                <p style="font-size: 14px; color: #6b7280;">
                  Cet email a été envoyé via EventFlow Pro.
                </p>
              </div>
            </div>
          </body>
        </html>
      `,
    };
  },
};

