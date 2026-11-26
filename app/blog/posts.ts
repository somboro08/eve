export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  coverImage: string;
  readingTime: number;
  createdAt: string;
  category: string;
  slug: string;
  content: string[];
}

export const POSTS: BlogPost[] = [
  {
    id: '1',
    title: 'Comment optimiser la sélection de vos prestataires événementiels',
    excerpt:
      'Découvrez les meilleures pratiques pour filtrer et choisir les partenaires qui feront le succès de votre prochain événement.',
    coverImage:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&q=80&w=1600',
    readingTime: 6,
    createdAt: '2026-02-28',
    category: 'Stratégie',
    slug: 'optimiser-selection-prestataires',
    content: [
      'La réussite d’un événement repose rarement sur un seul prestataire. Elle dépend d’un écosystème cohérent, capable de travailler avec la même exigence de qualité et de respecter un calendrier serré.',
      'Commencez par formaliser vos besoins avant de parcourir les annonces : nombre de participants, niveau de service attendu, budget global et contraintes techniques. Un brief clair vous permet de comparer les prestataires sur des critères objectifs plutôt que sur une impression.',
      'Sur la marketplace, utilisez les filtres de spécialité, de tarif et de disponibilité. Vérifiez ensuite les références, les certifications et les avis. Un prestataire qui a déjà travaillé sur un format similaire au vôtre réduit considérablement les risques de dernière minute.',
      'Enfin, engagez la conversation tôt. Une demande de recrutement envoyée plusieurs semaines avant l’événement laisse le temps de valider les détails, d’ajuster le devis et de signer les engagements dans de bonnes conditions.',
    ],
  },
  {
    id: '2',
    title: 'Le guide complet du Form Builder : créer des parcours fluides',
    excerpt:
      'Apprenez à utiliser la logique conditionnelle et le système de grille pour augmenter votre taux de conversion de 40%.',
    coverImage:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1600',
    readingTime: 8,
    createdAt: '2026-02-25',
    category: 'Tutoriel',
    slug: 'guide-form-builder-avance',
    content: [
      'Un formulaire efficace ne demande jamais plus d’informations que nécessaire. Chaque champ doit avoir une raison d’être, et l’ordre dans lequel il apparaît influence directement le taux de complétion.',
      'Commencez par les informations d’identité — nom, prénom, e-mail — puis progressez vers les questions plus engageantes. Les modèles de champs fréquents du Form Builder vous permettent d’ajouter ces blocs en un clic, avec le bon type de validation.',
      'La logique conditionnelle est votre meilleur allié pour personnaliser le parcours. Affichez une question sur l’hébergement uniquement si le participant a choisi le présentiel, ou demandez des précisions uniquement lorsqu’une réponse l’exige.',
      'Terminez par un écran de confirmation clair, avec un récapitulatif et les prochaines étapes. Un formulaire bien conçu ne se contente pas de collecter des données : il rassure et guide la personne jusqu’au bout.',
    ],
  },
  {
    id: '3',
    title: 'Tendances 2026 : L’IA dans la gestion des appels à projets',
    excerpt:
      'Comment l’intelligence artificielle révolutionne la notation et l’évaluation des dossiers de candidature à grande échelle.',
    coverImage:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=1600',
    readingTime: 10,
    createdAt: '2026-02-20',
    category: 'Innovation',
    slug: 'ia-appels-projets-2026',
    content: [
      'Les programmes d’innovation reçoivent désormais des centaines, parfois des milliers de candidatures. Face à ce volume, l’intelligence artificielle devient un outil d’aide à la décision, jamais un substitut au jugement humain.',
      'Les usages les plus matures concernent la pré-analyse : détection de dossiers incomplets, extraction des critères clés, synthèse des propositions et repérage des doublons. Les équipes gagnent un temps précieux sur les tâches répétitives.',
      'La transparence reste essentielle. Les candidats doivent savoir comment leurs dossiers sont évalués, et les jurys doivent pouvoir expliquer leurs décisions. Une IA utilisée sans cadre clair fragilise la confiance.',
      'La meilleure approche combine automatisation et délibération humaine : l’outil prépare le travail, le comité arbitre. C’est cette complémentarité qui permet de traiter plus de dossiers sans sacrifier la qualité de l’évaluation.',
    ],
  },
  {
    id: '4',
    title: 'Organiser un concours d’innovation : les erreurs à éviter',
    excerpt:
      'Retour d’expérience sur 100 programmes lancés via EventFlow Pro et les pièges classiques lors de la phase de délibération.',
    coverImage:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=1600',
    readingTime: 5,
    createdAt: '2026-02-15',
    category: 'Expérience',
    slug: 'erreurs-eviter-concours-innovation',
    content: [
      'Les concours d’innovation échouent rarement à cause du manque de candidats. Ils échouent plus souvent à cause d’un règlement flou, d’un calendrier irréaliste ou d’une communication tardive.',
      'Première erreur fréquente : annoncer des critères d’évaluation sans les détailler. Les candidats doivent comprendre le poids de chaque critère et le format attendu du dossier. Un règlement précis évite des centaines de questions.',
      'Deuxième erreur : sous-estimer la phase de délibération. Prévoyez du temps pour les échanges, les auditions et les vérifications. Un jury pressé prend de mauvaises décisions et fragilise la crédibilité du programme.',
      'Enfin, soignez l’expérience des candidats non retenus. Un retour synthétique et une invitation à revenir l’année suivante transforment une déception en relation durable avec votre écosystème.',
    ],
  },
];

export function getPostBySlug(slug: string) {
  return POSTS.find((post) => post.slug === slug);
}
