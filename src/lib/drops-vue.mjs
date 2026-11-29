// Dépôt : Leonessa2/gazette — fichier : src/lib/drops-vue.mjs (29/11/2026)
// Titre et cartes du diaporama « Drops » de l'accueil, à l'heure de Paris.
// Sert deux fois : à la construction (page servie, lue par Google) et dans
// le navigateur au chargement, pour que « ce soir », « à venir » et le compte
// à rebours restent justes même si la page a été construite la veille.
// Aucune donnée inventée : heure inconnue (comics) = date seule.
const TZ = 'Europe/Paris';
const partie = (d, o) => new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, ...o }).format(d);
const jourParis = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const ecartJours = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);
const echap = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function moment(d) {
  // jour (AAAA-MM-JJ) et heure de Paris d'un drop ; sans heure : son jour de sortie
  if (d.instant) { const t = new Date(d.instant); return { jour: jourParis(t), heure: partie(t, { hour: '2-digit', minute: '2-digit' }), t }; }
  return { jour: d.date, heure: '', t: null };
}
const heureTexte = (h) => { const [hh, mm] = h.split(':').map(Number); return `${hh} h${mm ? ` ${String(mm).padStart(2, '0')}` : ''}`; };

export function vueDrops(liste, maintenant = new Date()) {
  const auj = jourParis(maintenant);
  const ds = (liste || []).map((d) => ({ ...d, m: moment(d) }));
  const aVenir = ds.filter((d) => (d.m.t ? d.m.t > maintenant : d.m.jour >= auj));
  const passes = ds.filter((d) => !aVenir.includes(d));
  const tete = aVenir[0] || null;
  // 5 cartes : les 2 derniers sortis puis les suivants (comme la maquette)
  const avant = passes.slice(-Math.max(2, 5 - aVenir.length));
  const cartes = [...avant, ...aVenir].slice(0, 5).map((d) => {
    const e = ecartJours(auj, d.m.jour);
    const date = e === 0 ? "Aujourd'hui" : maj(partie(new Date(`${d.m.jour}T12:00:00Z`), { weekday: 'short', day: 'numeric' }).replace('.', '.'));
    const passe = passes.includes(d);
    const enCours = d === tete && e === 0 && d.m.t;
    const nb = d.type === 'collectible' && d.pieces && d.pieces.length > 1 ? ` · ${d.pieces.length} collectibles` : '';
    return { nom: d.nom + nb, image: d.image, type: d.type, date: d.m.heure ? `${date} · ${d.m.heure}` : date, aujourdhui: e === 0,
      statut: passe ? 'Sorti' : enCours ? 'Dans' : e === 0 ? "Aujourd'hui" : 'À venir', cd: enCours ? d.instant : '', passe, now: d === tete };
  });
  let titre, texte;
  if (!tete) {
    titre = 'Les derniers<br><em>drops</em><br>VeVe.';
    texte = 'Les sorties VeVe de la semaine, leurs tirages et leurs raretés, au même endroit.';
  } else {
    const e = ecartJours(auj, tete.m.jour);
    const h = tete.m.heure ? heureTexte(tete.m.heure) : '';
    const hNum = tete.m.heure ? Number(tete.m.heure.slice(0, 2)) : 0;
    const quand = e === 0 ? (h && hNum >= 18 ? 'Ce soir' : "Aujourd'hui") : e === 1 ? 'Demain'
      : e < 7 ? maj(partie(new Date(`${tete.m.jour}T12:00:00Z`), { weekday: 'long' }))
      : `Le ${partie(new Date(`${tete.m.jour}T12:00:00Z`), { day: 'numeric', month: 'long' })}`;
    titre = `${quand},<br>ça <em>drop</em>${h ? `<br>à ${h}.` : '.'}`;
    const quandTexte = e === 0 ? (h ? (hNum >= 18 ? `ce soir à ${h}` : `aujourd'hui à ${h}`) : "aujourd'hui")
      : e === 1 ? `demain${h ? ` à ${h}` : ''}` : `le ${partie(new Date(`${tete.m.jour}T12:00:00Z`), { weekday: 'long', day: 'numeric', month: 'long' })}${h ? ` à ${h}` : ''}`;
    const tir = tete.tirage ? `, ${new Intl.NumberFormat('fr-FR').format(tete.tirage)} exemplaires${tete.raretes.length > 1 ? ` en ${tete.raretes.length} raretés` : ''}` : '';
    const pieces = tete.type === 'collectible' && tete.pieces && tete.pieces.length > 1
      ? ` : ${tete.pieces.length} collectibles (dont ${tete.pieces.slice(0, 2).map(echap).join(' et ')})` : '';
    texte = `${echap(tete.nom)}${tete.marque && !tete.nom.includes(tete.marque) ? ` (${echap(tete.marque)})` : ''}${pieces} sort ${quandTexte}${tir}. Le calendrier de la semaine, les tirages et les raretés au même endroit, à l'heure française.`;
  }
  return { titre, texte, cartes };
}

// Rendu HTML d'une carte (même balisage que la maquette V14)
export function carteHtml(c) {
  const cls = ['day', c.passe ? 'out' : '', c.now && c.cd ? 'now' : ''].filter(Boolean).join(' ');
  const st = c.cd ? `Dans <span class="cd" data-cd="${c.cd}">--:--:--</span>` : c.statut;
  return `<a class="${cls}" href="/veve-tracker/"><img src="${echap(c.image)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><div><span class="d"${c.aujourdhui ? ' style="color:var(--rouge)"' : ''}>${echap(c.date)}</span><h3>${echap(c.nom)}</h3><span class="st">${st}</span></div></a>`;
}
