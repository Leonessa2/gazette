// Dépôt : Leonessa2/gazette — fichier : src/lib/newsletter.mjs (29/11/2026)
// Lettre mensuelle de VeVe France (décision de Preda du 29/11 ; service Brevo,
// gratuit, choisi par le projet Newsletters & classements). L'adresse du
// formulaire Brevo vient de la variable du dépôt NEWSLETTER_FORMULAIRE (posée
// par le relecteur) : jamais écrite dans le code. Vide ou mal formée = aucun
// module, aucune page (jamais un formulaire qui ne marche pas).
const v = String(process.env.NEWSLETTER_FORMULAIRE || '').trim();
export const FORMULAIRE = /^https:\/\/[a-z0-9-]+\.sibforms\.com\/serve\/[A-Za-z0-9_\-+\/=]+$/.test(v) ? v : '';
// Noms des champs relevés dans le code « HTML simple » du formulaire Brevo
// « Lettre VeVe France (site) » (compte VEVEFRANCE, 29/11/2026).
export const CHAMPS = { email: 'EMAIL', piege: 'email_address_check', langue: 'locale', type: 'html_type' };
