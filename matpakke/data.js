// All maten, barna og butikken i Matpakkespillet.
// type: brod (legges på fjøla), smor (smøres med kniven), skive (legges oppå), bit (rett i matboksen)
// hoved: gjør barnet mett. godteri: læreren blir sint.
export const KATEGORIER = [
  { id: 'brod', navn: 'Brød', ikon: '🍞' },
  { id: 'palegg', navn: 'Pålegg', ikon: '🧈' },
  { id: 'gront', navn: 'Grønnsaker', ikon: '🥕' },
  { id: 'frukt', navn: 'Frukt', ikon: '🍎' },
  { id: 'verden', navn: 'Hele verden', ikon: '🌍' },
  { id: 'drikke', navn: 'Drikke', ikon: '🥛' },
  { id: 'sott', navn: 'Søtt', ikon: '🍫' }
];

const m = (id, navn, kat, type, ekstra) => Object.assign({ id, navn, kat, type }, ekstra);
const bit = (kat, hoved, liste) => liste.map(([id, navn, ikon]) => m(id, navn, kat, 'bit', { ikon, hoved, godteri: kat === 'sott' }));

export const MAT = [
  m('grovbrod', 'Grovbrød', 'brod', 'brod', { form: 'skive', skorpe: '#7a4a22', midt: '#c99a62', korn: 1 }),
  m('loff', 'Loff', 'brod', 'brod', { form: 'skive', skorpe: '#c98a45', midt: '#f8e7c4' }),
  m('knekkebrod', 'Knekkebrød', 'brod', 'brod', { form: 'knekk', skorpe: '#a8713a', midt: '#d3a366', korn: 1 }),
  m('rundstykke', 'Rundstykke', 'brod', 'brod', { form: 'rund', skorpe: '#b87835', midt: '#f1d6a2' }),
  m('lompe', 'Lompe', 'brod', 'brod', { form: 'rund', skorpe: '#e0cda6', midt: '#f6ebd2' }),

  m('smor', 'Smør', 'palegg', 'smor', { farge: '#ffe48a', beholder: 'boks' }),
  m('sjokopalegg', 'Sjokoladepålegg', 'palegg', 'smor', { farge: '#5b2f17', beholder: 'glass' }),
  m('leverpostei', 'Leverpostei', 'palegg', 'smor', { farge: '#b98a72', beholder: 'boks' }),
  m('syltetoy', 'Jordbærsyltetøy', 'palegg', 'smor', { farge: '#c81e3a', beholder: 'glass' }),
  m('peanottsmor', 'Peanøttsmør', 'palegg', 'smor', { farge: '#c98a3c', beholder: 'glass' }),
  m('smoreost', 'Smøreost', 'palegg', 'smor', { farge: '#fff6e6', beholder: 'tube' }),
  m('kaviar', 'Kaviar', 'palegg', 'smor', { farge: '#f08a68', beholder: 'tube' }),
  m('makrell', 'Makrell i tomat', 'palegg', 'smor', { farge: '#d4532b', beholder: 'boks' }),
  m('brunost', 'Brunost', 'palegg', 'skive', { farge: '#b5713a', skive: 'ost' }),
  m('gulost', 'Gulost', 'palegg', 'skive', { farge: '#ffd04d', skive: 'ost' }),
  m('skinke', 'Skinke', 'palegg', 'skive', { farge: '#f4a3a8', skive: 'skinke' }),
  m('salami', 'Salami', 'palegg', 'skive', { farge: '#b3373a', skive: 'salami' }),
  m('egg', 'Egg', 'palegg', 'skive', { farge: '#ffffff', skive: 'egg' }),

  ...bit('gront', false, [['agurk', 'Agurk', '🥒'], ['gulrot', 'Gulrot', '🥕'], ['mais', 'Mais', '🌽'], ['tomat', 'Tomat', '🍅'],
    ['paprika', 'Paprika', 'svg:paprika'], ['brokkoli', 'Brokkoli', '🥦'], ['salat', 'Salat', '🥬'], ['avokado', 'Avokado', '🥑'],
    ['sopp', 'Sopp', '🍄'], ['chili', 'Chili', '🌶️'], ['aubergine', 'Aubergine', '🍆']]),
  ...bit('frukt', false, [['eple', 'Eple', '🍎'], ['banan', 'Banan', '🍌'], ['druer', 'Druer', '🍇'], ['jordbaer', 'Jordbær', '🍓'],
    ['blabaer', 'Blåbær', 'svg:blabaer'], ['vannmelon', 'Vannmelon', '🍉'], ['paere', 'Pære', '🍐'], ['appelsin', 'Appelsin', '🍊'],
    ['ananas', 'Ananas', '🍍'], ['kiwi', 'Kiwi', '🥝'], ['fersken', 'Fersken', '🍑']]),
  ...bit('verden', true, [['pizza', 'Pizza fra Italia', '🍕'], ['spagetti', 'Spagetti fra Italia', '🍝'], ['taco', 'Taco fra Mexico', '🌮'],
    ['burrito', 'Burrito fra Mexico', '🌯'], ['sushi', 'Sushi fra Japan', '🍣'], ['risball', 'Risball fra Japan', '🍙'],
    ['nudler', 'Nudler fra Kina', '🍜'], ['dumplings', 'Dumplings fra Kina', '🥟'], ['karri', 'Karri fra India', '🍛'],
    ['croissant', 'Croissant fra Frankrike', '🥐'], ['pretzel', 'Pretzel fra Tyskland', '🥨'], ['paella', 'Paella fra Spania', '🥘'],
    ['burger', 'Burger fra USA', '🍔'], ['pannekaker', 'Pannekaker', '🥞'], ['polse', 'Pølse i brød', '🌭'], ['reker', 'Reker', '🍤']]),
  ...bit('drikke', false, [['vann', 'Vann', 'svg:vann'], ['melk', 'Melk', '🥛'], ['brus', 'Brus', '🥤']]),
  ...bit('sott', false, [['melkesjokolade', 'Melkesjokolade', '🍫'], ['iskrem', 'Iskrem', '🍦'], ['kjeks', 'Kjeks', '🍪'], ['godteri', 'Godteri', '🍬'],
    ['kjaerlighet', 'Kjærlighet på pinne', '🍭'], ['smultring', 'Smultring', '🍩'], ['kake', 'Kake', '🍰'], ['popkorn', 'Popkorn', '🍿']])
];
export const matMed = {}; MAT.forEach(x => { matMed[x.id] = x; });
matMed.brus.godteri = true;

// Alle barna elsker sjokolade, iskrem og kjeks. De liker noen grønnsaker, men ikke alle.
export const BARN = [
  { id: 'ludvig', navn: 'Ludvig', har: '#e8c26a', frisyre: 'kort', genser: '#2f7fd6', hud: '#f7cfae', tone: 1.5,
    misliker: ['brokkoli', 'tomat', 'sopp', 'chili', 'aubergine', 'salat', 'avokado', 'makrell', 'kaviar', 'sushi', 'karri', 'reker', 'kiwi'] },
  { id: 'karin', navn: 'Karin', har: '#8a4b22', frisyre: 'fletter', genser: '#d8457a', hud: '#f5c9a6', tone: 1.8,
    misliker: ['sopp', 'chili', 'aubergine', 'mais', 'avokado', 'salat', 'leverpostei', 'makrell', 'salami', 'nudler', 'karri', 'paella', 'ananas'] },
  { id: 'olav', navn: 'Olav', har: '#4a2d1a', frisyre: 'krolle', genser: '#2f9a62', hud: '#eebd97', tone: 1.3,
    misliker: ['tomat', 'paprika', 'chili', 'sopp', 'brokkoli', 'aubergine', 'smoreost', 'brunost', 'peanottsmor', 'sushi', 'dumplings', 'reker', 'paere'] }
];
export const liker = (barn, id) => !barn.misliker.includes(id);

export const BOKSER = [
  { id: 'enkel', navn: 'Blå matboks', pris: 20, farge: '#3f8fe0', merke: '', taaler: 0 },
  { id: 'dino', navn: 'Dinoboks', pris: 35, farge: '#58b368', merke: '🦖', taaler: 0 },
  { id: 'enhjorning', navn: 'Enhjørningboks', pris: 35, farge: '#e58bd0', merke: '🦄', taaler: 0 },
  { id: 'staal', navn: 'Stålboks', pris: 60, farge: '#aab6c2', merke: '🛡️', taaler: 1 },
  { id: 'rom', navn: 'Romboks', pris: 100, farge: '#4b3fa8', merke: '🚀', taaler: 3 }
];
export const SEKKER = [
  { id: 'rod', navn: 'Rød sekk', pris: 30, farge: '#d8423f', merke: '' },
  { id: 'gronn', navn: 'Grønn sekk', pris: 30, farge: '#3d9457', merke: '' },
  { id: 'fotball', navn: 'Fotballsekk', pris: 45, farge: '#2c4f9e', merke: '⚽' },
  { id: 'katt', navn: 'Kattesekk', pris: 45, farge: '#f09a3e', merke: '🐱' },
  { id: 'stjerne', navn: 'Stjernesekk', pris: 80, farge: '#6a3fb5', merke: '⭐' }
];
export const BILER = [
  { id: 'rod', navn: 'Rød bil', pris: 0, farge: '#b3161b' },
  { id: 'bla', navn: 'Blå bil', pris: 60, farge: '#0f4fa8' },
  { id: 'gronn', navn: 'Grønn bil', pris: 60, farge: '#1d6b3c' },
  { id: 'gul', navn: 'Gul bil', pris: 90, farge: '#f0b400' },
  { id: 'svart', navn: 'Svart bil', pris: 120, farge: '#15171c' }
];
export const finn = (liste, id) => liste.find(x => x.id === id);
