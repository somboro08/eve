import type { FieldType } from '../types/form-types';

export interface FieldExample {
  /** Libellé affiché dans le formulaire */
  label: string;
  /** Nom technique envoyé avec la réponse */
  name: string;
  placeholder?: string;
  description?: string;
  /** Permet à un exemple de passer le champ vers un type plus précis (ex: text → email) */
  type?: FieldType;
  options?: string[];
  validation?: { type: 'email' | 'phone' | 'url'; message: string }[];
  advanced?: { rows?: number; min?: number; max?: number; accept?: string };
}

const emailValidation = [{ type: 'email' as const, message: 'Adresse e-mail invalide.' }];
const phoneValidation = [{ type: 'phone' as const, message: 'Numéro de téléphone invalide.' }];
const urlValidation = [{ type: 'url' as const, message: 'Adresse web invalide.' }];

/**
 * Modèles de champs les plus utilisés, classés par type de composant.
 * Un exemple peut préciser un `type` afin de convertir un champ texte
 * générique en champ email, téléphone, URL, etc.
 */
export const FIELD_EXAMPLES: Partial<Record<FieldType, FieldExample[]>> = {
  text: [
    { label: 'Nom', name: 'nom', placeholder: 'Votre nom', description: 'Nom de famille du participant.' },
    { label: 'Prénom', name: 'prenom', placeholder: 'Votre prénom' },
    { label: 'Nom complet', name: 'nom_complet', placeholder: 'Prénom et nom' },
    { label: 'Email', name: 'email', placeholder: 'vous@exemple.com', type: 'email', validation: emailValidation },
    { label: 'Téléphone', name: 'telephone', placeholder: '+225 07 00 00 00 00', type: 'phone', validation: phoneValidation },
    { label: 'Entreprise', name: 'entreprise', placeholder: 'Nom de votre organisation' },
    { label: 'Fonction / Poste', name: 'fonction', placeholder: 'Ex : Responsable marketing' },
    { label: 'Ville', name: 'ville', placeholder: 'Ex : Abidjan' },
    { label: 'Pays', name: 'pays', placeholder: 'Ex : Côte d’Ivoire' },
    { label: 'Secteur d’activité', name: 'secteur_activite', placeholder: 'Ex : Technologie' },
  ],
  email: [
    { label: 'Adresse e-mail', name: 'email', placeholder: 'vous@exemple.com', validation: emailValidation },
    { label: 'E-mail professionnel', name: 'email_professionnel', placeholder: 'prenom.nom@entreprise.com', validation: emailValidation },
    { label: 'E-mail de contact', name: 'email_contact', placeholder: 'contact@exemple.com', validation: emailValidation },
    { label: 'E-mail du responsable', name: 'email_responsable', placeholder: 'responsable@exemple.com', validation: emailValidation },
    { label: 'E-mail de facturation', name: 'email_facturation', placeholder: 'facturation@exemple.com', validation: emailValidation },
    { label: 'E-mail secondaire', name: 'email_secondaire', placeholder: 'autre@exemple.com', validation: emailValidation },
    { label: 'E-mail de l’organisation', name: 'email_organisation', placeholder: 'contact@organisation.com', validation: emailValidation },
    { label: 'E-mail du candidat', name: 'email_candidat', placeholder: 'candidat@exemple.com', validation: emailValidation },
    { label: 'E-mail de l’invité', name: 'email_invite', placeholder: 'invite@exemple.com', validation: emailValidation },
    { label: 'E-mail de confirmation', name: 'email_confirmation', placeholder: 'confirmation@exemple.com', validation: emailValidation },
  ],
  phone: [
    { label: 'Téléphone mobile', name: 'telephone_mobile', placeholder: '+225 07 00 00 00 00', validation: phoneValidation },
    { label: 'Téléphone fixe', name: 'telephone_fixe', placeholder: '+225 27 00 00 00 00', validation: phoneValidation },
    { label: 'WhatsApp', name: 'whatsapp', placeholder: '+225 07 00 00 00 00', validation: phoneValidation },
    { label: 'Téléphone professionnel', name: 'telephone_professionnel', placeholder: '+225 27 00 00 00 00', validation: phoneValidation },
    { label: 'Numéro de contact', name: 'numero_contact', placeholder: '+225 07 00 00 00 00', validation: phoneValidation },
    { label: 'Téléphone du responsable', name: 'telephone_responsable', placeholder: '+225 07 00 00 00 00', validation: phoneValidation },
    { label: 'Numéro d’urgence', name: 'numero_urgence', placeholder: '+225 07 00 00 00 00', validation: phoneValidation },
    { label: 'Téléphone de l’organisation', name: 'telephone_organisation', placeholder: '+225 27 00 00 00 00', validation: phoneValidation },
    { label: 'Numéro de rappel', name: 'numero_rappel', placeholder: '+225 07 00 00 00 00', validation: phoneValidation },
    { label: 'Téléphone de facturation', name: 'telephone_facturation', placeholder: '+225 27 00 00 00 00', validation: phoneValidation },
  ],
  textarea: [
    { label: 'Message', name: 'message', placeholder: 'Votre message…', advanced: { rows: 4 } },
    { label: 'Présentation / Bio', name: 'presentation', placeholder: 'Présentez-vous en quelques lignes…', advanced: { rows: 5 } },
    { label: 'Motivation', name: 'motivation', placeholder: 'Pourquoi souhaitez-vous participer ?', advanced: { rows: 5 } },
    { label: 'Besoins particuliers', name: 'besoins_particuliers', placeholder: 'Allergies, accessibilité, régime alimentaire…', advanced: { rows: 3 } },
    { label: 'Commentaires', name: 'commentaires', placeholder: 'Vos remarques…', advanced: { rows: 3 } },
    { label: 'Expérience professionnelle', name: 'experience_professionnelle', placeholder: 'Décrivez votre parcours…', advanced: { rows: 5 } },
    { label: 'Description du projet', name: 'description_projet', placeholder: 'Décrivez votre projet…', advanced: { rows: 5 } },
    { label: 'Adresse complète', name: 'adresse_complete', placeholder: 'Rue, quartier, ville…', advanced: { rows: 3 } },
    { label: 'Objectifs', name: 'objectifs', placeholder: 'Quels sont vos objectifs ?', advanced: { rows: 4 } },
    { label: 'Remarques supplémentaires', name: 'remarques', placeholder: 'Toute information utile…', advanced: { rows: 3 } },
  ],
  number: [
    { label: 'Âge', name: 'age', placeholder: '18', advanced: { min: 0, max: 120 } },
    { label: 'Nombre de participants', name: 'nombre_participants', placeholder: '1', advanced: { min: 1 } },
    { label: 'Quantité', name: 'quantite', placeholder: '1', advanced: { min: 1 } },
    { label: 'Budget estimé', name: 'budget_estime', placeholder: '0' },
    { label: 'Nombre d’accompagnants', name: 'nombre_accompagnants', placeholder: '0', advanced: { min: 0 } },
    { label: 'Années d’expérience', name: 'annees_experience', placeholder: '0', advanced: { min: 0 } },
    { label: 'Effectif de l’entreprise', name: 'effectif_entreprise', placeholder: '10', advanced: { min: 0 } },
    { label: 'Montant du sponsor', name: 'montant_sponsor', placeholder: '0', advanced: { min: 0 } },
    { label: 'Note sur 10', name: 'note', placeholder: '8', advanced: { min: 0, max: 10 } },
    { label: 'Nombre de places', name: 'nombre_places', placeholder: '1', advanced: { min: 1 } },
  ],
  date: [
    { label: 'Date de naissance', name: 'date_naissance' },
    { label: 'Date de l’événement', name: 'date_evenement' },
    { label: 'Date de début', name: 'date_debut' },
    { label: 'Date de fin', name: 'date_fin' },
    { label: 'Date d’arrivée', name: 'date_arrivee' },
    { label: 'Date de départ', name: 'date_depart' },
    { label: 'Date de disponibilité', name: 'date_disponibilite' },
    { label: 'Date limite de candidature', name: 'date_limite_candidature' },
    { label: 'Date de facturation', name: 'date_facturation' },
    { label: 'Date de signature', name: 'date_signature' },
  ],
  time: [
    { label: 'Heure d’arrivée', name: 'heure_arrivee' },
    { label: 'Heure de début', name: 'heure_debut' },
    { label: 'Heure de fin', name: 'heure_fin' },
    { label: 'Heure de retrait', name: 'heure_retrait' },
    { label: 'Horaire préféré', name: 'horaire_prefere' },
    { label: 'Heure de rendez-vous', name: 'heure_rendez_vous' },
    { label: 'Heure de navette', name: 'heure_navette' },
    { label: 'Heure d’ouverture', name: 'heure_ouverture' },
    { label: 'Heure de fermeture', name: 'heure_fermeture' },
    { label: 'Créneau souhaité', name: 'creneau_souhaite' },
  ],
  datetime: [
    { label: 'Date et heure de l’événement', name: 'date_heure_evenement' },
    { label: 'Date et heure de rendez-vous', name: 'date_heure_rendez_vous' },
    { label: 'Début de l’atelier', name: 'debut_atelier' },
    { label: 'Fin de l’atelier', name: 'fin_atelier' },
    { label: 'Créneau de bénévolat', name: 'creneau_benevolat' },
    { label: 'Créneau de livraison', name: 'creneau_livraison' },
    { label: 'Date et heure d’arrivée', name: 'date_heure_arrivee' },
    { label: 'Date et heure de départ', name: 'date_heure_depart' },
    { label: 'Moment du rappel', name: 'moment_rappel' },
    { label: 'Période souhaitée', name: 'periode_souhaitee' },
  ],
  select: [
    {
      label: 'Civilité',
      name: 'civilite',
      options: ['M.', 'Mme', 'Mx', 'Ne pas préciser'],
    },
    {
      label: 'Secteur d’activité',
      name: 'secteur_activite',
      options: ['Technologie', 'Finance', 'Santé', 'Éducation', 'Commerce', 'Industrie', 'Autre'],
    },
    {
      label: 'Taille de l’entreprise',
      name: 'taille_entreprise',
      options: ['1-10 salariés', '11-50 salariés', '51-200 salariés', '201-500 salariés', '500+ salariés'],
    },
    {
      label: 'Niveau d’expérience',
      name: 'niveau_experience',
      options: ['Débutant', 'Intermédiaire', 'Avancé', 'Expert'],
    },
    {
      label: 'Tranche d’âge',
      name: 'tranche_age',
      options: ['Moins de 18 ans', '18-24 ans', '25-34 ans', '35-44 ans', '45-54 ans', '55 ans et plus'],
    },
    {
      label: 'Pays',
      name: 'pays',
      options: ['Côte d’Ivoire', 'Sénégal', 'Bénin', 'Burkina Faso', 'Mali', 'Cameroun', 'France', 'Autre'],
    },
    {
      label: 'Formule de participation',
      name: 'formule_participation',
      options: ['Standard', 'Premium', 'VIP', 'Étudiant'],
    },
    {
      label: 'Préférence de contact',
      name: 'preference_contact',
      options: ['Email', 'Téléphone', 'WhatsApp', 'SMS'],
    },
    {
      label: 'Comment nous avez-vous connu ?',
      name: 'source_connaissance',
      options: ['Réseaux sociaux', 'Recommandation', 'Recherche Google', 'Partenaire', 'Événement précédent', 'Autre'],
    },
    {
      label: 'Taille de t-shirt',
      name: 'taille_tshirt',
      options: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    },
  ],
  radio: [
    {
      label: 'Participation confirmée',
      name: 'participation',
      options: ['Oui, je participe', 'Non, je ne participe pas', 'Peut-être'],
    },
    {
      label: 'Format de participation',
      name: 'format_participation',
      options: ['Présentiel', 'En ligne', 'Hybride'],
    },
    {
      label: 'Repas',
      name: 'preference_repas',
      options: ['Standard', 'Végétarien', 'Végan', 'Sans gluten', 'Sans porc'],
    },
    {
      label: 'Mode de paiement',
      name: 'mode_paiement',
      options: ['Mobile money', 'Carte bancaire', 'Virement', 'Espèces'],
    },
    {
      label: 'Session souhaitée',
      name: 'session_souhaitee',
      options: ['Matin', 'Après-midi', 'Soirée'],
    },
    {
      label: 'Besoin d’hébergement',
      name: 'besoin_hebergement',
      options: ['Oui', 'Non', 'Déjà réservé'],
    },
    {
      label: 'Besoin de transport',
      name: 'besoin_transport',
      options: ['Oui', 'Non'],
    },
    {
      label: 'Niveau d’étude',
      name: 'niveau_etude',
      options: ['Secondaire', 'Licence', 'Master', 'Doctorat', 'Autre'],
    },
    {
      label: 'Type de candidature',
      name: 'type_candidature',
      options: ['Individuelle', 'En équipe', 'Startup', 'Association'],
    },
    {
      label: 'Accord de confidentialité',
      name: 'accord_confidentialite',
      options: ['J’accepte', 'Je refuse'],
    },
  ],
  checkbox: [
    { label: 'Consentement RGPD', name: 'consentement_rgpd', options: ['J’accepte que mes données soient traitées conformément à la politique de confidentialité.'] },
    { label: 'Conditions générales', name: 'acceptation_cgu', options: ['J’accepte les conditions générales d’utilisation.'] },
    { label: 'Centre d’intérêts', name: 'centres_interet', options: ['Technologie', 'Design', 'Marketing', 'Finance', 'Ressources humaines'] },
    { label: 'Options de participation', name: 'options_participation', options: ['Ateliers', 'Conférences', 'Networking', 'Dîner de gala'] },
    { label: 'Services souhaités', name: 'services_souhaites', options: ['Hébergement', 'Restauration', 'Transport', 'Accompagnement'] },
    { label: 'Newsletter', name: 'newsletter', options: ['Je souhaite recevoir les actualités par e-mail.'] },
    { label: 'Disponibilités', name: 'disponibilites', options: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'] },
    { label: 'Matériel requis', name: 'materiel_requis', options: ['Ordinateur portable', 'Projecteur', 'Micro', 'Connexion internet'] },
    { label: 'Sujets qui m’intéressent', name: 'sujets_interet', options: ['Innovation', 'Intelligence artificielle', 'Développement durable', 'Entrepreneuriat'] },
    { label: 'Autorisation photo', name: 'autorisation_photo', options: ['J’autorise l’utilisation de mon image lors de l’événement.'] },
  ],
  file: [
    { label: 'CV / Curriculum vitae', name: 'cv', advanced: { accept: '.pdf,.doc,.docx' } },
    { label: 'Pièce d’identité', name: 'piece_identite', advanced: { accept: '.pdf,.jpg,.jpeg,.png' } },
    { label: 'Justificatif de domicile', name: 'justificatif_domicile', advanced: { accept: '.pdf,.jpg,.jpeg,.png' } },
    { label: 'Portfolio', name: 'portfolio', advanced: { accept: '.pdf,.zip' } },
    { label: 'Lettre de motivation', name: 'lettre_motivation', advanced: { accept: '.pdf,.doc,.docx' } },
    { label: 'Diplôme / Certificat', name: 'diplome', advanced: { accept: '.pdf' } },
    { label: 'Facture', name: 'facture', advanced: { accept: '.pdf' } },
    { label: 'Présentation du projet', name: 'presentation_projet', advanced: { accept: '.pdf,.ppt,.pptx' } },
    { label: 'Autorisation signée', name: 'autorisation_signee', advanced: { accept: '.pdf' } },
    { label: 'Document complémentaire', name: 'document_complementaire' },
  ],
  image: [
    { label: 'Photo de profil', name: 'photo_profil', advanced: { accept: 'image/*' } },
    { label: 'Logo de l’entreprise', name: 'logo_entreprise', advanced: { accept: 'image/*' } },
    { label: 'Photo du projet', name: 'photo_projet', advanced: { accept: 'image/*' } },
    { label: 'Bannière de l’événement', name: 'banniere_evenement', advanced: { accept: 'image/*' } },
    { label: 'Justificatif en image', name: 'justificatif_image', advanced: { accept: 'image/*' } },
    { label: 'Capture d’écran', name: 'capture_ecran', advanced: { accept: 'image/*' } },
    { label: 'Photo d’identité', name: 'photo_identite', advanced: { accept: 'image/*' } },
    { label: 'Visuel de candidature', name: 'visuel_candidature', advanced: { accept: 'image/*' } },
    { label: 'Photo de l’équipe', name: 'photo_equipe', advanced: { accept: 'image/*' } },
    { label: 'Image de couverture', name: 'image_couverture', advanced: { accept: 'image/*' } },
  ],
  url: [
    { label: 'Site web', name: 'site_web', placeholder: 'https://www.exemple.com', validation: urlValidation },
    { label: 'Profil LinkedIn', name: 'linkedin', placeholder: 'https://www.linkedin.com/in/…', validation: urlValidation },
    { label: 'Portfolio en ligne', name: 'portfolio_url', placeholder: 'https://…', validation: urlValidation },
    { label: 'Page GitHub', name: 'github', placeholder: 'https://github.com/…', validation: urlValidation },
    { label: 'Réseau social', name: 'reseau_social', placeholder: 'https://…', validation: urlValidation },
    { label: 'Vidéo de présentation', name: 'video_presentation', placeholder: 'https://youtube.com/…', validation: urlValidation },
    { label: 'Article / Publication', name: 'article', placeholder: 'https://…', validation: urlValidation },
    { label: 'Site de l’entreprise', name: 'site_entreprise', placeholder: 'https://www.entreprise.com', validation: urlValidation },
    { label: 'Devis en ligne', name: 'devis_url', placeholder: 'https://…', validation: urlValidation },
    { label: 'Lien de référence', name: 'lien_reference', placeholder: 'https://…', validation: urlValidation },
  ],
  address: [
    { label: 'Adresse postale', name: 'adresse_postale', placeholder: 'Rue, quartier, ville' },
    { label: 'Adresse de facturation', name: 'adresse_facturation', placeholder: 'Adresse complète' },
    { label: 'Adresse de livraison', name: 'adresse_livraison', placeholder: 'Adresse complète' },
    { label: 'Adresse de l’événement', name: 'adresse_evenement', placeholder: 'Lieu de l’événement' },
    { label: 'Adresse de l’entreprise', name: 'adresse_entreprise', placeholder: 'Siège social' },
    { label: 'Lieu de résidence', name: 'lieu_residence', placeholder: 'Ville et pays' },
    { label: 'Adresse de l’hébergement', name: 'adresse_hebergement', placeholder: 'Hôtel ou résidence' },
    { label: 'Point de retrait', name: 'point_retrait', placeholder: 'Adresse du point de retrait' },
    { label: 'Adresse du siège', name: 'adresse_siege', placeholder: 'Adresse du siège social' },
    { label: 'Adresse secondaire', name: 'adresse_secondaire', placeholder: 'Adresse alternative' },
  ],
  rating: [
    { label: 'Satisfaction globale', name: 'satisfaction_globale' },
    { label: 'Qualité de l’événement', name: 'qualite_evenement' },
    { label: 'Qualité de l’accueil', name: 'qualite_accueil' },
    { label: 'Pertinence du contenu', name: 'pertinence_contenu' },
    { label: 'Organisation', name: 'qualite_organisation' },
    { label: 'Recommandation', name: 'recommandation' },
    { label: 'Expérience globale', name: 'experience_globale' },
    { label: 'Qualité de la restauration', name: 'qualite_restauration' },
    { label: 'Qualité des intervenants', name: 'qualite_intervenants' },
    { label: 'Note de la candidature', name: 'note_candidature' },
  ],
  scale: [
    { label: 'Probabilité de recommander', name: 'probabilite_recommandation' },
    { label: 'Niveau de satisfaction', name: 'niveau_satisfaction' },
    { label: 'Niveau de motivation', name: 'niveau_motivation' },
    { label: 'Facilité d’utilisation', name: 'facilite_utilisation' },
    { label: 'Intérêt pour le programme', name: 'interet_programme' },
    { label: 'Qualité perçue', name: 'qualite_percue' },
    { label: 'Pertinence de l’offre', name: 'pertinence_offre' },
    { label: 'Niveau de confiance', name: 'niveau_confiance' },
    { label: 'Priorité du besoin', name: 'priorite_besoin' },
    { label: 'Score d’évaluation', name: 'score_evaluation' },
  ],
  signature: [
    { label: 'Signature du participant', name: 'signature_participant' },
    { label: 'Signature du responsable', name: 'signature_responsable' },
    { label: 'Signature de l’organisateur', name: 'signature_organisateur' },
    { label: 'Signature du parent / tuteur', name: 'signature_tuteur' },
    { label: 'Signature du partenaire', name: 'signature_partenaire' },
    { label: 'Validation du contrat', name: 'validation_contrat' },
    { label: 'Accord de participation', name: 'accord_participation' },
    { label: 'Consentement éclairé', name: 'consentement_eclaire' },
    { label: 'Signature de l’entreprise', name: 'signature_entreprise' },
    { label: 'Signature du prestataire', name: 'signature_prestataire' },
  ],
  calculation: [
    { label: 'Total à payer', name: 'total_a_payer' },
    { label: 'Sous-total', name: 'sous_total' },
    { label: 'Montant TVA', name: 'montant_tva' },
    { label: 'Total participants', name: 'total_participants' },
    { label: 'Total des options', name: 'total_options' },
    { label: 'Remise appliquée', name: 'remise_appliquee' },
    { label: 'Montant restant', name: 'montant_restant' },
    { label: 'Budget total', name: 'budget_total' },
    { label: 'Score final', name: 'score_final' },
    { label: 'Moyenne', name: 'moyenne' },
  ],
};

export function fieldExampleOptions(type: FieldType): FieldExample[] {
  return FIELD_EXAMPLES[type] ?? [];
}
