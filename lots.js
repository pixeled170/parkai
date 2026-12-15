// Verified facts about car parks near Kozminski University (checked 14 Dec 2026).
// Every number here has a source. Capacity marked est:true is estimated from the mapped area (~25 m² per space).
window.CHECKED = '2026-12-14';
window.DEST = { lat: 52.27151, lon: 21.01403, en: 'Kozminski University', pl: 'Akademia Leona Koźmińskiego', addr: 'Jagiellońska 57/59' };
window.LOTMETA = [
  { id: 'alk', kind: 'campus', n: ['Kozminski University car park', 'Parking Akademii Koźmińskiego'], addr: 'Jagiellońska 57/59',
    cap: 328, est: true, tariff: 'alk', hours: 'h24max', access: 'alk',
    src: [['Kozminski parking FAQ', 'https://baza-wiedzy.kozminski.edu.pl/article/student-parking-faq/?lang=en_GB']] },
  { id: 'gnp', kind: 'mall', n: ['Galeria Nowa Praga car park (APCOA)', 'Parking Galeria Nowa Praga (APCOA)'], addr: 'Jagiellońska 82a',
    cap: 650, tariff: 'gnp', hours: 'h24', access: 'gnp',
    src: [['APCOA – Galeria Nowa Praga', 'https://www.apcoa.pl/en/short-term-parking/locations/warszawa/galeria-nowa-praga-warszawa']] },
  { id: 'j82f', kind: 'lot', n: ['APCOA car park Jagiellońska 82F', 'Parking APCOA Jagiellońska 82F'], addr: 'Jagiellońska 82F',
    cap: 80, tariff: 'j82f', hours: 'h24', access: 'apcoa',
    src: [['APCOA – Jagiellońska 82F', 'https://www.apcoa.pl/en/short-term-parking/locations/warszawa/warszawa-ul-jagielonska-82f']] },
  { id: 'jbays', kind: 'street', n: ['Parking bays on Jagiellońska service road', 'Zatoki parkingowe przy Jagiellońskiej'], addr: 'Jagiellońska',
    cap: 13, tariff: 'street', hours: 'road', access: 'public',
    src: [['OpenStreetMap (capacity 6 + 7)', 'https://www.openstreetmap.org/way/1455434612']] },
  { id: 'zeran', kind: 'street', n: ['Street parking Jagiellońska · Żerań', 'Parkowanie przy Jagiellońskiej · Żerań'], addr: 'Jagiellońska',
    cap: null, tariff: 'street', hours: 'road', access: 'public',
    src: [['OpenStreetMap', 'https://www.openstreetmap.org/way/439845517']] },
  { id: 'jsouth', kind: 'lot', n: ['Car park Jagiellońska (south)', 'Parking Jagiellońska (południe)'], addr: 'Jagiellońska',
    cap: 117, est: true, tariff: 'unknown', hours: 'unknown', access: 'public',
    src: [['OpenStreetMap', 'https://www.openstreetmap.org/way/738049047']] },
  { id: 'kots', kind: 'street', n: ['Street parking Kotsisa', 'Parkowanie przy Kotsisa'], addr: 'Aleksandra Kotsisa',
    cap: 20, tariff: 'street', hours: 'road', access: 'public',
    src: [['OpenStreetMap (capacity 14 + 6, 1 accessible)', 'https://www.openstreetmap.org/way/1491070979']] },
  { id: 'fso', kind: 'lot', n: ['APCOA car parks · FSO Główna', 'Parkingi APCOA · FSO Główna'], addr: 'Główna (FSO)',
    cap: 282, est: true, tariff: 'fso', hours: 'h24', access: 'apcoa',
    src: [['OpenStreetMap tariff tags', 'https://www.openstreetmap.org/way/1498877841']] },
  { id: 'zat', kind: 'lot', n: ['Free car park Zatylna', 'Bezpłatny parking Zatylna'], addr: 'Zatylna',
    cap: 171, est: true, tariff: 'free', hours: 'open', access: 'public',
    src: [['OpenStreetMap (fee=no)', 'https://www.openstreetmap.org/way/25896061']] },
  { id: 'odr', kind: 'lot', n: ['Free car park Odrowąża', 'Bezpłatny parking Odrowąża'], addr: 'św. Jacka Odrowąża',
    cap: 37, est: true, tariff: 'free', hours: 'open', access: 'public',
    src: [['OpenStreetMap (fee=no)', 'https://www.openstreetmap.org/way/229056897']] }
];
// Spaces for disabled drivers as mapped on OpenStreetMap (capacity:disabled). Lots not listed: not published.
window.ACCESSIBLE = { alk: 2, kots: 1, jbays: 0 };
// Mapped EV charging points near campus (OpenStreetMap, checked 15 Dec 2026). None of the car park operators publishes chargers.
window.EVPTS = [
  { lat: 52.27018, lon: 21.01646, n: 2, op: '', src: 'https://www.openstreetmap.org/way/738037716' },
  { lat: 52.27541, lon: 21.02724, n: 2, op: 'E.ON', src: 'https://www.openstreetmap.org/node/9365337822' },
  { lat: 52.28701, lon: 21.01802, n: 2, op: 'E.ON', src: 'https://www.openstreetmap.org/node/9366078410' }
];
// Fixed notices from mapped data (refreshed live from OpenStreetMap when online).
window.NOTICES = [
  { lot: 'alk', lat: 52.27154, lon: 21.0139, k: 'gate', src: 'https://baza-wiedzy.kozminski.edu.pl/article/student-parking-faq/?lang=en_GB' },
  { lot: 'gnp', lat: 52.27302, lon: 21.01816, k: 'register', src: 'https://www.apcoa.pl/en/short-term-parking/locations/warszawa/galeria-nowa-praga-warszawa' },
  { lot: 'alk', lat: 52.2719, lon: 21.01547, k: 'works', src: 'https://www.openstreetmap.org/way/252753618' },
  { lot: 'j82f', lat: 52.27190, lon: 21.02050, k: 'site', src: 'https://www.openstreetmap.org/way/1355129158' }
];
