// src/data/filmsData.js

/**
 * @params (pas de paramètres pour cette fonction, elle génère simplement une liste de films factices)
 * @returns (un tableau d'objets représentant des films, avec des propriétés telles que id, title, director, category, year, duration, rating, thumbnail, videoUrl, synopsis, aiDetails, directorProfile et isWinner)
 * 
 */

// Fonction utilitaire pour générer des films factices
const generateFilms = () => {
  const films = [];
  const categories = ["Sci-Fi", "Docu-IA", "Animation", "Expérimental", "Drame", "Horreur"];
  const tools = ["Midjourney", "Runway Gen-2", "Pika Labs", "Stable Diffusion", "Sora", "DALL-E 3"];
// je génère 50 films avec des données aléatoires pour les tests et le développement de l'application.
  for (let i = 1; i <= 50; i++) {
    // Chaque film a un titre, un réalisateur, 
    // une catégorie choisie aléatoirement, 
    // une année de sortie, une durée, une note, une miniature,
    //  une URL de vidéo (placeholder), un synopsis, des détails sur les outils d'IA utilisés,
    //  un profil du réalisateur et une indication s'il est gagnant ou non.
    films.push({
      id: i,
      title: `Film Projet ${i} - L'Aube Synthétique`,
      director: `Réalisateur ${i}`,
      category: categories[Math.floor(Math.random() * categories.length)],
      year: 2026,
      duration: "03:45",
      rating: (Math.random() * (5 - 3) + 3).toFixed(1), // Note entre 3.0 et 5.0
      thumbnail: `https://picsum.photos/seed/${i + 100}/800/450`, // Image aléatoire
      videoUrl: "https://www.youtube.com/embed/Way9Dexny3w", // Bande annonce Dune: Part Two
      synopsis: "Dans un futur proche où les algorithmes dictent les émotions, une IA tente de composer sa première symphonie humaine. Une exploration visuelle des frontières de la conscience.",
      aiDetails: {
        visuals: tools[Math.floor(Math.random() * tools.length)],
        audio: "Suno AI",
        script: "GPT-4o"
      },
      directorProfile: {
        name: `Artiste ${i}`,
        bio: "Passionné par la fusion entre le code et l'art visuel depuis 10 ans.",
        avatar: `https://i.pravatar.cc/150?u=${i}`
      },
      isWinner: i <= 3 // Les 3 premiers sont considérés comme "Gagnants" pour le Palmarès
    });
  }
  return films;
};
// j'exporte les données générées pour qu'elles puissent être utilisées dans l'application,
//  notamment pour alimenter les différentes sections comme le Palmarès, les Projections et les Détails des Films.
export const filmsData = generateFilms();