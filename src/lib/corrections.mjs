// Dépôt : Leonessa2/gazette — fichier : src/lib/corrections.mjs (24/12/2026)
//
// Mises à jour de fond d'articles très lus dont le texte (onglet Articles du
// Sheet) a vieilli : un encart daté après l'image, et des paragraphes ou
// intertitres remplacés. La date de modification suit, parce que le contenu
// change vraiment (SEO-EXIGENCES A.5). L'adresse ne change jamais.
//
// Chaque remplacement vise UN bloc <p>, <h2> ou <h3> par le début de son texte
// (balises, espaces insécables et forme des apostrophes ignorés) ; null = bloc
// retiré. Si le texte du Sheet change et que le bloc n'est plus trouvé, rien ne
// casse : le bloc reste tel quel et la construction affiche un avertissement.
// Une fois le Sheet corrigé à la main, retirer l'entrée d'ici.
const CORRECTIONS = {
  '/blog/carte-pokemon-pikachu-illustrator-psa-10-de-logan-paul-auctions/': {
    modifie: '2026-12-24T20:00:00+00:00',
    titre: 'Carte Pikachu Illustrator PSA 10 de Logan Paul : prix de vente et record',
    extrait: 'La carte Pikachu Illustrator PSA 10 de Logan Paul a été vendue 16,492 millions de dollars chez Goldin en février 2026. Son histoire, son prix et les raisons de sa rareté.',
    encart: `<h2>Vendue 16,492 millions de dollars</h2>
<p><strong>Mise à jour du 24 décembre 2026.</strong> La carte Pikachu Illustrator PSA 10 de Logan Paul a été vendue <strong>16 492 000 dollars</strong> chez Goldin le 16 février 2026 : 13,3 millions au marteau, plus les frais d’acheteur. <a href="https://www.guinnessworldrecords.com/world-records/782465-most-expensive-trading-card-sold-at-auction-overall" rel="noopener">Guinness World Records</a> a homologué ce prix comme un record : c’est la carte à collectionner la plus chère vendue aux enchères, tous jeux et tous sports confondus.</p>
<p>Logan Paul l’avait obtenue en 2021 pour 5,275 millions de dollars. Son prix a donc plus que triplé en moins de cinq ans.</p>`,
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
  return { ...r, contenu_html: html, date_modification: c.modifie, ...(c.titre ? { titre: c.titre } : {}), ...(c.extrait ? { extrait: c.extrait } : {}) };
}
export { CORRECTIONS };
