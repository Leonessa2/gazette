// Dépôt : Leonessa2/gazette — fichier : src/lib/corrections.mjs (24/12/2026)
//
// Mises à jour de fond d'articles très lus dont le texte (onglet Articles du
// Sheet) a vieilli : un encart daté après l'image, et des paragraphes ou
// intertitres remplacés. La date de modification suit, parce que le contenu
// change vraiment (SEO-EXIGENCES A.5). L'adresse ne change jamais.
//
// Chaque remplacement vise UN bloc <p>, <h2> ou <h3> par le début de son texte
// (balises, espaces insécables et forme des apostrophes ignorés) ; null = bloc
// retiré. « mots » remplace des mots dans tout le texte de l'article (jamais dans
// une balise). « modifie » n'est posé que si le fond change. Si le texte du Sheet change et que le bloc n'est plus trouvé, rien ne
// casse : le bloc reste tel quel et la construction affiche un avertissement.
// Une fois le Sheet corrigé à la main, retirer l'entrée d'ici.
const CORRECTIONS = {
  '/blog/carte-pokemon-pikachu-illustrator-psa-10-de-logan-paul-auctions/': {
    modifie: '2026-12-24T20:00:00+00:00',
    titre: 'Carte Pikachu Illustrator PSA 10 de Logan Paul : prix de vente et record',
    extrait: 'La carte Pikachu Illustrator PSA 10 de Logan Paul a été vendue 16,492 millions de dollars chez Goldin en février 2026. Son histoire, son prix et les raisons de sa rareté.',
    encart: `<h2>Vendue 16,492 millions de dollars</h2>
<p><strong>Mise à jour du 24 décembre 2026.</strong> La carte Pikachu Illustrator PSA 10 de Logan Paul a été vendue <strong>16 492 000 dollars</strong> chez Goldin le 16 février 2026 : 13,3 millions au marteau, plus les frais d’acheteur. <a href="https://www.guinnessworldrecords.com/world-records/782465-most-expensive-trading-card-sold-at-auction-overall" rel="noopener">Guinness World Records</a> a homologué ce prix comme un record : c’est la carte à collectionner la plus chère vendue aux enchères, tous jeux et tous sports confondus.</p>
<p>Logan Paul l’avait obtenue en 2021 pour 5,275 millions de dollars. Son prix a donc plus que triplé en moins de cinq ans. Pour le récit de la vente : <a href="/blog/une-carte-pokemon-de-logan-paul-vendue-pour-165-millions-de-dollars/">Une carte Pokémon de Logan Paul vendue pour 16,5 millions de dollars</a>.</p>`,
    blocs: [
      ['La carte Pikachu Illustrator PSA 10 de Logan Paul, la carte Pokémon la plus chère jamais vendue, est de retour',
        null],
      ['Par l’équipe VeVe', '<em>Par l’équipe VeVe · 12 janvier 2026 · mis à jour par VeVe France</em>'],
      ['La carte Pokémon la plus célèbre au monde fait de nouveau',
        'En janvier 2026, Logan Paul a mis aux enchères sa carte Pikachu Illustrator PSA 10, la carte Pokémon la plus célèbre au monde. Les collectionneurs du monde entier ont suivi la vente.'],
      ['Figurant en tête d’affiche',
        'Elle était la vedette de la vente Pokémon et jeux de cartes 2026 de Goldin, la maison qui a contribué à asseoir sa légende. À la mi-janvier, les enchères étaient à 3,5 millions de dollars, soit 4,34 millions avec les frais d’acheteur.'],
      ['Pourquoi cette carte illustrée Pikachu est importante', 'Pourquoi la carte Pikachu Illustrator est si rare'],
      ['L’illustration Pikachu est souvent considérée',
        'La Pikachu Illustrator est souvent considérée comme le Graal des collectionneurs de Pokémon. Offerte aux gagnants d’un concours d’illustration de CoroCoro Comic en 1998, elle n’existe qu’à 39 exemplaires officiels. Cette rareté la rend véritablement exceptionnelle.'],
      ['La carte Pokémon la plus chère jamais vendue a atteint', 'En 2021, un premier record à 5,275 millions de dollars'],
      ['La carte est de nouveau mise en vente',
        'La vente de 2026 était la première depuis cet achat. Elle comprenait aussi le collier de diamants que Logan Paul portait avec la carte à WrestleMania 38, et la promesse d’une remise en main propre à l’acheteur.'],
      ['Les enchères prolongées débutent',
        'Les enchères prolongées ont commencé le dimanche 15 février 2026 et se sont terminées dans la nuit : chaque nouvelle offre repoussait la fin de 30 minutes.'],
      ['Cette vente aux enchères s’inscrit également',
        'Cette vente s’inscrit dans la relation plus large de Logan Paul avec Goldin. Il apparaît régulièrement dans la série Netflix « King of Collectibles : The Goldin Touch », qui lève le voile sur le monde des objets de collection haut de gamme.'],
      ['L’émission présente des lots importants',
        'L’émission présente des lots importants, des ventes record et les acteurs du monde de la collection. La Pikachu Illustrator de Logan Paul est devenue un symbole de l’essor des cartes Pokémon, et cette vente l’a confirmé.'],
      ['Quand se termine la vente aux enchères', 'Combien vaut la carte Pikachu Illustrator PSA 10 ?'],
      ['La vente aux enchères se termine le dimanche',
        'Le seul exemplaire noté PSA 10 a été vendu 16 492 000 dollars, frais compris, le 16 février 2026. Pour comparer : l’exemplaire noté PSA 9 que Logan Paul avait donné dans l’échange de 2021 était estimé à 1,275 million de dollars.'],
      ['Quelles autres cartes Pokémon de grande valeur', 'Quelles autres cartes Pokémon étaient dans la même vente ?'],
      ['Outre la carte Pikachu Illustrator', 'La vente comprenait plusieurs autres cartes Pokémon haut de gamme, telles que :'],
      ['D’autres lots peuvent être consultés', null],
      ['Combien existe-t-il de cartes Pokémon Illustrator', 'Combien existe-t-il de cartes Pikachu Illustrator ?'],
      ['Alors que le compte à rebours', null],
    ],
  },
  '/blog/comment-regarder-les-films-jurassic-park-dans-lordre-chronologique/': {
    modifie: '2026-12-24T20:00:00+00:00',
    encart: `<h2>L’ordre des films Jurassic Park en bref</h2>
<ol>
<li>Jurassic Park (1993)</li>
<li>Le Monde perdu : Jurassic Park (1997)</li>
<li>Jurassic Park III (2001)</li>
<li>Jurassic World (2015)</li>
<li>Jurassic World : Fallen Kingdom (2018)</li>
<li>Jurassic World : Le Monde d’après (2022)</li>
<li>Jurassic World : Renaissance (2025)</li>
</ol>
<p>L’ordre de sortie est aussi l’ordre de l’histoire : il suffit de suivre les dates. Deux séries animées de Netflix, « La Colo du Crétacé » et sa suite « La Théorie du chaos », complètent la saga, mais les films se suivent très bien sans elles.</p>`,
    blocs: [
      ['Que vous revoyiez la trilogie originale',
        'Que vous revoyiez la trilogie originale ou découvriez les derniers films, les regarder dans l’ordre aide à mieux comprendre l’histoire. Ce guide présente les sept films Jurassic Park et Jurassic World dans l’ordre chronologique, jusqu’à <em>Jurassic World : Renaissance</em>.'],
      ['6. Jurassic World : La Domination', '6. Jurassic World : Le Monde d’après (2022)'],
      ['7. Jurassic World Renaissance', '7. Jurassic World : Renaissance (2025)'],
      ['L’histoire de Jurassic World continue d’évoluer',
        '<em>Jurassic World : Renaissance</em> (<em>Jurassic World Rebirth</em> en version originale) ouvre un nouveau chapitre. Sorti en 2025, il se déroule cinq ans après <em>Jurassic World : Le Monde d’après</em> et suit une nouvelle équipe, chargée de récupérer du matériel génétique sur certains des plus grands dinosaures encore en vie. Les personnages et l’intrigue sont nouveaux, mais le film s’inscrit dans la même chronologie que les précédents.'],
      ['Le film Jurassic World Rebirth est-il lié', 'Jurassic World : Renaissance est-il lié aux premiers Jurassic Park ?'],
      ['Oui. Jurassic World Rebirth introduit',
        'Oui. <em>Jurassic World : Renaissance</em> présente de nouveaux personnages et une nouvelle histoire, mais dans la même chronologie que les films <em>Jurassic Park</em> et <em>Jurassic World</em>. Il se passe cinq ans après <em>Le Monde d’après</em>, sans repartir de zéro ni ignorer les événements passés. Les fans de longue date reconnaîtront les liens avec les films précédents ; les nouveaux spectateurs peuvent le voir seul.'],
    ],
  },
  '/blog/explication-de-tous-les-mechants-de-spider-man-un-nouveau-jour/': {
    modifie: '2026-12-24T20:00:00+00:00',
    titre: 'Les méchants de Spider-Man : la liste, et ceux de Brand New Day',
    encart: `<p>Dans les comics, Spider-Man affronte des dizaines d’ennemis. Voici les plus connus, avec leur première apparition, puis ceux de l’époque « Brand New Day » et du film de 2026.</p>
<h2>Les grands méchants de Spider-Man</h2>
<ul>
<li><strong>Le Vautour</strong> (Adrian Toomes) : The Amazing Spider-Man #2</li>
<li><strong>Le Docteur Octopus</strong> (Otto Octavius) : The Amazing Spider-Man #3</li>
<li><strong>L’Homme-sable</strong> (Flint Marko) : The Amazing Spider-Man #4</li>
<li><strong>Le Lézard</strong> (Curt Connors) : The Amazing Spider-Man #6</li>
<li><strong>Électro</strong> (Max Dillon) : The Amazing Spider-Man #9</li>
<li><strong>Mystério</strong> (Quentin Beck) : The Amazing Spider-Man #13</li>
<li><strong>Le Bouffon Vert</strong> (Norman Osborn) : The Amazing Spider-Man #14</li>
<li><strong>Kraven le chasseur</strong> (Sergei Kravinoff) : The Amazing Spider-Man #15</li>
<li><strong>Le Rhino</strong> (Aleksei Sytsevich) : The Amazing Spider-Man #41</li>
<li><strong>Venom</strong> (Eddie Brock) : The Amazing Spider-Man #300</li>
<li><strong>Carnage</strong> (Cletus Kasady) : The Amazing Spider-Man #361</li>
</ul>
<h2>Les méchants de Brand New Day</h2>`,
    mots: [['Un nouveau jour', 'Brand New Day'], ['The Hand', 'la Main']],
    blocs: [
      ['Pierre tombale', 'Tombstone'],
      ['Tarentule', 'Tarantula'],
      ['Baguette', 'Ramrod'],
      ['L’histoire de Tarantula en tant que Spider-Man',
        'Tarantula affronte Spider-Man depuis bien avant <em>Brand New Day</em>. Le Tarantula original, Anton Miguel Rodriguez, était originaire de la nation sud-américaine fictive de Delvadia. Il commença comme révolutionnaire avant de devenir un homme de main et un assassin à la solde du gouvernement, armé de pointes empoisonnées dissimulées dans ses gants et ses bottes.'],
    ],
  },
  '/blog/que-regarder-avant-spider-man-brand-new-day/': {
    modifie: '2026-12-24T20:00:00+00:00',
    // Titres d'exploitation français des films, traduits mot à mot par erreur
    mots: [['Un tout nouveau jour', 'Brand New Day'], ['Un nouveau jour', 'Brand New Day'], ['Un jour nouveau', 'Brand New Day'],
      ['Pas de retour à la maison', 'No Way Home'], ['Impossible de rentrer chez soi', 'No Way Home'], ['Retour à la maison', 'No Way Home'],
      ['Retour aux sources', 'Homecoming'], ['Loin de chez soi', 'Far From Home'], ['Guerre civile', 'Civil War']],
    blocs: [
      ['Cela semble particulièrement pertinent',
        '<em>Brand New Day</em> éloigne Peter des grands événements du multivers et le ramène à New York, à la criminalité de rue et à ses responsabilités de tous les jours. Il est utile d’avoir ses débuts en tête.'],
      ['Il existe aussi une raison très pratique',
        'Il existe aussi une raison très pratique de revoir <em>Homecoming</em> : Mac Gargan, le futur Scorpion, y apparaît déjà.'],
      ['De nombreux fans voient Brand New Day',
        '<em>Brand New Day</em> revient à une histoire plus ancrée dans la rue. Cela rend <em>Daredevil</em> et <em>The Punisher</em> dignes d’intérêt, sans qu’il soit nécessaire de regarder toutes les saisons avant le film.'],
      ['La question du méchant est l’une',
        'Le film réunit plusieurs adversaires, dont Scorpion (Mac Gargan, déjà aperçu dans <em>Homecoming</em>) et Tombstone. Notre guide des <a href="/blog/explication-de-tous-les-mechants-de-spider-man-un-nouveau-jour/">méchants de Spider-Man</a> les présente un par un.'],
      ['Marvel n’a pas encore centré le film', null],
      ['Cela dit, il semble bien que Peter', null],
      ['Scorpion est le nom qui retient', null],
      ['Tombstone serait également présent', null],
      ['Les analyses de bandes-annonces', null],
      ['Le point essentiel est clair', null],
      ['Cette approche me semble plus intéressante', null],
      ['Quand sortira Spider-Man', 'Quand est sorti Spider-Man : Brand New Day ?'],
      ['Spider-Man : Un tout nouveau jour sortira', 'Le film est sorti au cinéma à la fin du mois de juillet 2026.'],
      ['Marvel indique que le film est réalisé', 'Il est réalisé par Destin Daniel Cretton, avec Tom Holland dans le rôle de Peter Parker.'],
      ['Aucune date de sortie en streaming', null],
      ['Dernières séries à voir avant', 'En résumé : quoi voir avant Spider-Man : Brand New Day'],
      ['Pour une liste de surveillance', 'Le plus simple, dans l’ordre :'],
      ['C’est un jour nouveau', null],
    ],
  },
  '/blog/les-bandes-dessinees-marvel-les-plus-cheres-jamais-vendues/': {
    // Noms des séries tels qu'ils sont imprimés sur les numéros
    blocs: [
      ['Fantastique incroyable #15', 'Amazing Fantasy #15'],
      ['Les Quatre Fantastiques #1', 'Fantastic Four #1'],
      ['Contes de suspense #39', 'Tales of Suspense #39'],
      ['L’incroyable Spider-Man #1', 'The Amazing Spider-Man #1'],
      ['L’Incroyable Hulk #1', 'The Incredible Hulk #1'],
      ['Voyage dans le mystère #83', 'Journey into Mystery #83'],
    ],
  },
  '/blog/les-meilleurs-droides-de-star-wars-que-tout-fan-devrait-connaitre/': {
    blocs: [['De plus en plus de fans de droïdes', 'D’autres droïdes que les fans n’oublient pas']],
  },
  '/blog/comment-maitre-splinter-a-entraine-les-tortues-ninja-pour-en-faire-des-heros/': {
    mots: [['Splinter est incarné par Hamato Yoshi', 'Splinter est Hamato Yoshi']],
    blocs: [['Qui a dressé les Tortues Ninja', 'Qui a entraîné les Tortues Ninja ?']],
  },
  '/blog/qui-est-l-april-o-neil-a-teenage-mutant-ninja-turtles/': {
    titre: 'Qui est April O’Neil dans les Tortues Ninja ?',
    blocs: [
      ['Qui est April O’Neil dans Teenage', null],
      ['April O’Neil est l’un des personnages humains', 'April O’Neil est l’un des personnages humains les plus importants des Tortues Ninja (Teenage Mutant Ninja Turtles, ou TMNT).'],
      ['Teenage Mutant Ninja Turtles', null],
      ['(TMNT). Connue pour son courage', 'Connue pour son courage, son intelligence et son amitié étroite avec Leonardo, Raphael, Donatello et Michelangelo, April sert souvent de lien entre les Tortues et le monde humain.'],
    ],
  },
  '/blog/comment-the-foot-clan-est-devenu-le-plus-grand-ennemi-de-ninja-turtles/': {
    titre: 'Comment le Foot Clan est devenu le plus grand ennemi des Tortues Ninja',
    mots: [['de the Foot Clan', 'du Foot Clan'], ['à the Foot Clan', 'au Foot Clan'], ['the Foot Clan', 'le Foot Clan'], ['The Foot Clan', 'Le Foot Clan'], ['la Foot Clan', 'le Foot Clan'], ['Dirigée par l\'impitoyable', 'Dirigé par l\'impitoyable']],
    blocs: [['Comment the Foot Clan est devenu', null]],
  },
  // Tournures de la traduction automatique, sans changement de fond.
  '/blog/le-ducobi-x-staple-arrive-sur-veve-avec-notre-tout-premier-vaisseau/': {
    blocs: [],
    mots: [['Uniquement pour les loisirs créatifs.', 'Il ne s’obtient que par fabrication.'], ['Le Chaser et le Craft', 'Le Chaser et la fabrication'], ['une 9 édition Chaser', 'un Chaser à 9 exemplaires'],
      ['est arrivé dans une si petite course que', 'est sorti en si petite quantité que'], ['Special Edition conçu', 'Special Edition à fabriquer']],
  },
  '/blog/dunkeys-series-3x-de-2myoung-debarque-sur-veve-le-14-decembre/': {
    blocs: [],
    mots: [["Aucune édition of the 11 TRIPLE X-RAY n'est mise de côté", 'Aucun des 11 TRIPLE X-RAY n’est mis de côté'], ["donc chacune d'entre elles sera placée dans la boîte surprise", 'ils seront donc tous placés dans les boîtes surprises']],
  },
  '/blog/en-memoire-de-frank-miller-19572026-l-artiste-qui-a-change-comics/': {
    blocs: [],
    mots: [['qui mélange les traditions japonaises et européennes comics', 'qui mêle les traditions de la bande dessinée japonaise et européenne']],
  },
};

const norme = (h) => String(h).replace(/<[^>]+>/g, '').replace(/&nbsp;|&#160;/g, ' ').replace(/&rsquo;|&#8217;|&#39;|'/g, '’')
  .replace(/&laquo;/g, '«').replace(/&raquo;/g, '»').replace(/[\s\u00a0\u202f]+/g, ' ').replace(/ ([:;?!»])/g, '$1').replace(/« /g, '«').trim();

// Renvoie { html, manques } : le texte corrigé et les débuts de blocs non trouvés.
export function corrigerHtml(html, c) {
  const reste = new Map(c.blocs.map(([debut, nouveau]) => [norme(debut), nouveau]));
  let sortie = String(html || '').replace(/<(p|h2|h3)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi, (m, b, at = '', dedans) => {
    const t = norme(dedans);
    for (const [debut, nouveau] of reste) {
      if (!t.startsWith(debut)) continue;
      reste.delete(debut);
      return nouveau === null ? '' : `<${b}${at}>${nouveau}</${b}>`;
    }
    return m;
  });
  if (c.mots) {
    // Texte seul : on ne touche jamais l'intérieur d'une balise (adresses, alt).
    sortie = sortie.replace(/(<[^>]*>)|([^<]+)/g, (m, balise, t) => (balise ? balise : c.mots.reduce((x, [a, b]) => x.split(a).join(b), t)));
  }
  if (c.encart) {
    // Après l'image du début (si le texte commence par elle), sinon tout en haut.
    const tete = sortie.match(/^\s*<figure[\s\S]*?<\/figure>/i);
    sortie = tete ? tete[0] + '\n' + c.encart + sortie.slice(tete[0].length) : c.encart + '\n' + sortie;
  }
  return { html: sortie, manques: [...reste.keys()] };
}

export function corriger(r) {
  const c = CORRECTIONS[r.adresse];
  if (!c) return r;
  const { html, manques } = corrigerHtml(r.contenu_html, c);
  for (const d of manques) console.warn(`::warning title=Correction sans effet::${r.adresse} : bloc introuvable « ${d.slice(0, 60)} » (texte du Sheet changé ?)`);
  return { ...r, contenu_html: html, ...(c.modifie ? { date_modification: c.modifie } : {}), ...(c.titre ? { titre: c.titre } : {}), ...(c.extrait ? { extrait: c.extrait } : {}) };
}
export { CORRECTIONS };
