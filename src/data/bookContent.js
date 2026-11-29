const wikisource = 'https://fr.wikisource.org/wiki/'

export const bookContent = {
  2: {
    edition: 'G. Charpentier, 1885',
    locator: 'Partie I, chapitre I · pages 1–12 de l’édition numérisée',
    excerpt:
      'Dans la plaine rase, sous la nuit sans étoiles, d’une obscurité et d’une épaisseur d’encre, un homme suivait seul la grande route de Marchiennes à Montsou, dix kilomètres de pavé coupant tout droit, à travers les champs de betteraves.',
    sourceUrl: `${wikisource}Germinal/Partie_I/Chapitre_1`,
    fullTextUrl: `${wikisource}Germinal/Texte_entier`,
    sourceName: 'Wikisource, édition G. Charpentier (1885)',
    rights: 'Œuvre originale d’Émile Zola (mort en 1902), domaine public. Édition numérisée citée séparément.',
  },
  3: {
    edition: 'Émile Testard, 1890',
    locator: 'Tome I : Fantine · Livre premier : Un juste · Chapitre I : Monsieur Myriel · pages 7–12',
    excerpt:
      'En 1815, M. Charles-François-Bienvenu Myriel était évêque de Digne. C’était un vieillard d’environ soixante-quinze ans ; il occupait le siége de Digne depuis 1806.',
    sourceUrl: `${wikisource}Les_Mis%C3%A9rables/Tome_1/Livre_1/01`,
    fullTextUrl: `${wikisource}Les_Mis%C3%A9rables`,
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
