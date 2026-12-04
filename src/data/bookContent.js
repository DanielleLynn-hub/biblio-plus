const wikisource = 'https://fr.wikisource.org/wiki/'

export const bookGuides = {
  1: {
    pitch: 'Après une panne dans le désert, un aviateur fait la rencontre d’un enfant venu d’une autre planète. Une fable sensible sur les liens que l’on choisit et la façon de regarder le monde.',
    themes: ['Amitié', 'Enfance', 'Solitude'],
    question: 'Qu’est-ce qui donne de la valeur à une relation ?',
  },
  2: {
    pitch: 'Dans le bassin minier du Nord, Étienne Lantier découvre la dureté du travail au fond et la colère qui grandit parmi les familles de mineurs.',
    themes: ['Justice sociale', 'Travail', 'Solidarité'],
    question: 'Que peut une communauté face à un système qui l’écrase ?',
  },
  3: {
    pitch: 'Jean Valjean tente de se reconstruire dans une société qui le réduit à son passé. Son parcours croise ceux de Fantine, Cosette et d’une ville en révolte.',
    themes: ['Rédemption', 'Justice', 'Compassion'],
    question: 'Une personne peut-elle échapper au jugement de son époque ?',
  },
  4: {
    pitch: 'À Alger, Meursault avance dans un quotidien qui déroute son entourage. Après un événement irréversible, le procès examine autant sa conduite que sa manière de ressentir.',
    themes: ['Absurde', 'Société', 'Choix'],
    question: 'Un procès juge-t-il les actes, les intentions ou les émotions ?',
  },
  5: {
    pitch: 'Une lettre inattendue ouvre à Harry les portes d’un monde magique, d’une école pleine de découvertes et d’un passé qu’il ne connaît pas encore.',
    themes: ['Amitié', 'Apprentissage', 'Courage'],
    question: 'Comment l’amitié aide-t-elle à affronter l’inconnu ?',
  },
  6: {
    pitch: 'Dans les yeux d’un écolier plein d’énergie, la famille, l’école et la bande de copains deviennent le théâtre de petites catastrophes et de grandes aventures.',
    themes: ['Enfance', 'Amitié', 'Humour'],
    question: 'Pourquoi les souvenirs d’enfance gardent-ils autant de relief ?',
  },
  7: {
    pitch: 'Passionnée de lecture et dotée d’une curiosité remarquable, Matilda cherche sa place dans un foyer qui ne comprend pas son potentiel.',
    themes: ['Lecture', 'Émancipation', 'Courage'],
    question: 'Comment faire entendre sa voix quand personne ne vous écoute ?',
  },
  8: {
    pitch: 'Seul sur une île, Robinson organise sa survie. L’arrivée de Vendredi bouleverse ses habitudes et l’oblige à repenser sa manière de vivre.',
    themes: ['Liberté', 'Nature', 'Rencontre'],
    question: 'La solitude change-t-elle notre idée de la civilisation ?',
  },
  9: {
    pitch: 'Une vaste traversée de l’histoire humaine, des premières communautés aux sociétés contemporaines, qui interroge les récits façonnant nos civilisations.',
    themes: ['Histoire', 'Civilisation', 'Humanité'],
    question: 'Quelles histoires communes rendent possible une société ?',
  },
  10: {
    pitch: 'Des grandes questions de l’univers aux objets les plus extrêmes, Stephen Hawking propose une introduction aux idées qui ont transformé la cosmologie.',
    themes: ['Cosmologie', 'Science', 'Temps'],
    question: 'Jusqu’où les lois de la physique peuvent-elles expliquer l’univers ?',
  },
  11: {
    pitch: 'Dans ce premier tome, Simone de Beauvoir examine les constructions historiques, les mythes et les savoirs qui ont façonné la place des femmes.',
    themes: ['Histoire', 'Égalité', 'Philosophie'],
    question: 'Comment distinguer les faits des idées reçues sur le genre ?',
  },
  12: {
    pitch: 'Hannah Arendt étudie les conditions historiques et politiques qui ont rendu possibles l’antisémitisme moderne, l’impérialisme et les régimes totalitaires.',
    themes: ['Histoire', 'Politique', 'Libertés'],
    question: 'Quels mécanismes fragilisent les institutions et les droits ?',
  },
  13: {
    pitch: 'Dans le second tome, l’analyse se déplace vers les expériences vécues et les attentes sociales qui accompagnent les différentes étapes de la vie des femmes.',
    themes: ['Expérience vécue', 'Égalité', 'Société'],
    question: 'Comment les normes sociales influencent-elles les choix individuels ?',
  },
}

export const bookContent = {
  2: {
    edition: 'G. Charpentier, 1885',
    locator: 'Partie I, chapitre I · pages 1–12 de l’édition numérisée',
    excerpt:
      'Dans la plaine rase, sous la nuit sans étoiles, d’une obscurité et d’une épaisseur d’encre, un homme suivait seul la grande route de Marchiennes à Montsou, dix kilomètres de pavé coupant tout droit, à travers les champs de betteraves.',
    sourceUrl: `${wikisource}Germinal/Partie_I/Chapitre_1`,
    fullTextUrl: `${wikisource}Germinal/Texte_entier`,
    readingPage: 'Germinal/Texte_entier',
    readingMode: 'work',
    readingTitle: 'Germinal — texte intégral',
    readingDescription: 'L’œuvre complète est disponible dans le domaine public.',
    sourceName: 'Wikisource, édition G. Charpentier (1885)',
    rights: 'Œuvre originale d’Émile Zola (mort en 1902), domaine public. Édition numérisée citée séparément.',
  },
  3: {
    edition: 'Émile Testard, 1890',
    locator: 'Tome I : Fantine · Livre deuxième : La chute · Chapitre VI : Jean Valjean · pages 155–162',
    excerpt:
      'Un dimanche soir, Maubert Isabeau, boulanger sur la place de l’Église, à Faverolles, se disposait à se coucher, lorsqu’il entendit un coup violent dans la devanture grillée et vitrée de sa boutique.',
    sourceUrl: `${wikisource}Les_Mis%C3%A9rables/Tome_1/Livre_2/06`,
    fullTextUrl: `${wikisource}Les_Mis%C3%A9rables`,
    readingPage: 'Les Misérables',
    readingMode: 'table-of-contents',
    initialReadingPage: 'Les Misérables/Tome 1/Livre 2/06',
    readingTitle: 'Les Misérables — édition Émile Testard',
    readingDescription: 'Les chapitres de cette édition numérisée sont dans le domaine public et consultables dans Biblio+.',
    sourceName: 'Wikisource, édition Émile Testard (1890)',
    rights: 'Œuvre originale de Victor Hugo (mort en 1885), domaine public. Édition numérisée citée séparément.',
  },
}

export function getBookRights(book) {
  const content = bookContent[book.id]
  return {
    text: content?.rights
      ?? 'Droits réservés ou statut à vérifier. Aucun texte intégral ni extrait n’est reproduit sans licence documentée.',
    cover:
      'Autorisation de reproduction déclarée par le projet ; source, titulaire précis et mention de crédit non communiqués. Compléter ces informations selon les conditions de l’autorisation.',
    content,
    guide: bookGuides[book.id],
    readingSources: getReadingSources(book),
  }
}

export function getReadingSources(book) {
  const query = encodeURIComponent(`${book.title} ${book.author}`)
  return [
    {
      name: 'Google Livres',
      description: 'Consultez les éditions et les aperçus autorisés disponibles.',
      url: `https://books.google.com/books?q=${query}`,
    },
    {
      name: 'Open Library',
      description: 'Recherchez une édition à emprunter ou à lire selon les droits d’accès.',
      url: `https://openlibrary.org/search?q=${query}`,
    },
  ]
}

export const readingProgressKey = 'biblio:reading-progress'
