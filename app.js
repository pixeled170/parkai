/* ParkAI — mobile app. Real data only: verified car park facts, live routing/traffic (TomTom or OSRM),
   live incidents (TomTom), mapped works (OpenStreetMap) and live reports from drivers (ntfy.sh channel). */
(() => {
'use strict';
const CFG = window.PARKAI_CONFIG || {};
const GEO = window.LOTGEO || {};
const LOTS = (window.LOTMETA || []).filter(l => GEO[l.id]);
const DEST = window.DEST;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const K = Math.cos(52.27 * Math.PI / 180);
const dm = (a, b) => Math.hypot((a[0]-b[0])*111320, (a[1]-b[1])*111320*K);

/* ---------------- i18n ---------------- */
const T = {
en: {
 from: 'Where are you starting from?', to: 'Kozminski University', gps: 'Use my location', locating: 'Finding your location…', gpsErr: 'Location is not available. Type your address instead.',
 noStart: 'Where are you starting from?', noStartS: 'Type any address in Warsaw or tap the location button. ParkAI checks live traffic and shows where you can park when you get there.',
 driveCampus: 'Drive to campus', arrive: 'arrive {t}', liveTT: 'Live traffic · TomTom', noTraffic: 'Without live traffic · OpenStreetMap', delay: '+{n} min traffic', routing: 'Checking routes and traffic…',
 stay: 'Stay', h: 'h', min: 'min', iam: 'I am', student: 'Kozminski student / staff', visitor: 'Visitor',
 bestK: 'Best option when you arrive at {t}', go: 'Navigate', details: 'Details',
 why_spot: 'A driver reported a free spot here {m} min ago.', why_plenty: 'Drivers reported plenty of space {m} min ago.', why_none: 'No live reports yet; ranked by travel time, walk and price.',
 alerts: 'Road alerts & access rules', spotsH: 'Free spots reported by drivers', spotsNone: 'No free spots reported in the last 20 minutes. When you leave a spot, tap "I\'m leaving" so the next driver can take it.',
 allH: 'All car parks', sortNote: 'sorted for your arrival',
 drive: '{n} min drive', walk: '{n} min walk', free: 'Free', freeQ: 'Free*', unknownP: 'Price ?', forStay: 'for {d}',
 stSpots: '{n} free spot reported · {m} min ago', stSpotsN: '{n} free spots reported · {m} min ago', st_plenty: 'Plenty of space · {m} min ago', st_few: 'A few spaces · {m} min ago', st_full: 'Full · {m} min ago', stClosed: 'Entrance blocked · {m} min ago', stNone: 'No live reports',
 maybeTaken: 'may be taken by the time you arrive', likelyFree: 'likely still free when you arrive',
 cap: 'Capacity', capV: '{n} spaces', capE: '≈{n} spaces (estimated from mapped area)', capU: 'Not published',
 price: 'Price', hours: 'Opening hours', access: 'Access', sources: 'Sources', checked: 'Checked on {d}', reviews: 'Photos & reviews on Google Maps',
 h24: 'Open 24/7', h24max: 'Open 24/7 · max stay 120 h', road: 'Public road', open: 'Open area', unknown: 'Not published',
 tar_alk_s: 'Students & staff: 3 zł per hour until 16:59 (hours add up); night 17:00–6:59: 3 zł in total.', tar_alk_v: 'Visitors: 1st hour 7 zł, then 10 zł per hour until 16:59; night 17:00–6:59: 3 zł in total.',
 tar_gnp: 'First 3 hours free after registering your plate, then 5 zł per started hour.', tar_j82f: '5 zł per started hour, max 20 zł per day.',
 tar_fso: 'Under 1 h free; 1–2 h: 3 zł/h; 2 h or more: 4 zł/h (tariff as mapped on OpenStreetMap; check the sign).', tar_free: 'Free (OpenStreetMap: fee=no).',
 tar_street: 'Outside Warsaw\'s paid parking zone (it ends at ul. Starzyńskiego), so usually free. Check road signs.', tar_unknown: 'Fee not published. Check on site.',
 acc_alk: 'Barrier: entry with the licence plate or QR code registered in myKozminski; visitors pay the visitor rate.', acc_gnp: 'Open to everyone; register your plate to get the free hours.', acc_apcoa: 'Open to everyone; pay at the machine or in the APCOA FLOW app.', acc_public: 'Public',
 k_campus: 'Campus car park', k_mall: 'Shopping centre car park', k_lot: 'Car park', k_street: 'Street parking',
 n_gate: 'Barrier at the entrance', n_gateS: 'Students and staff enter with the plate or QR code registered in myKozminski. Visitors pay the visitor rate.',
 n_register: 'Register your plate', n_registerS: '3 hours are free only after you register your plate at the pay machine or in the APCOA FLOW app.',
 n_works: 'Road under construction', n_worksS: 'The service road beside the campus is mapped as under construction (one-way, 20 km/h).',
 n_site: 'Building site next door', n_siteS: 'Apartment buildings are under construction at Rozwojowa 8–10A, so expect construction vehicles.',
 n_osm: 'Road works mapped on {n}', n_osmS: 'Mapped on OpenStreetMap as under construction.',
 incOn: 'On the way to: {n}', incNear: 'Near the campus', incDelay: '+{n} min delay',
 cat: {0:'Traffic incident',1:'Accident',2:'Fog',3:'Dangerous conditions',4:'Rain',5:'Ice',6:'Traffic jam',7:'Lane closed',8:'Road closed',9:'Road works',10:'Wind',11:'Flooding',14:'Broken-down vehicle'},
 back: 'All car parks', navHere: 'Navigate here', navSpot: 'Navigate to this spot', gmaps: 'Google Maps', waze: 'Waze',
 repH: 'Report what you see', plenty: 'Plenty of space', few: 'A few spaces', full: 'Full', leaving: 'I\'m leaving a spot', blocked: 'Entrance blocked', repsH: 'Reports in the last 2 hours', repsNone: 'No reports yet. Be the first.',
 r_free: 'Free spot', r_taken: 'Spot taken', r_level_plenty: 'Plenty of space', r_level_few: 'A few spaces', r_level_full: 'Full', r_closed: 'Entrance blocked', r_open: 'Open again', ago: '{m} min ago',
 thanks: 'Thanks! Other drivers can see your report now.', sendErr: 'Report not sent. Check your connection.', wait: 'Please wait a moment before the next report.',
 pinMode: 'Tap the map where the free spot is.', farLot: 'You are not at this car park. Tap the map where the free spot is.',
 navTo: 'Navigating to {n}', inM: 'In {d}', remain: 'Left', eta: 'Arrival', status: 'Status', end: 'End', sim: 'Simulate drive', followGps: 'Following your GPS position',
 targetSpot: 'Heading to a free spot reported {m} min ago (green marker).', targetEnt: 'No free spot reported here, so ParkAI takes you to the entrance. Please report what you find.',
 goEnt: 'Look for another space here', nowFull: '{n} was just reported full.', spotTaken: 'The spot you are heading to was just taken.', switchTo: 'Go to {n} instead', rerouting: 'Recalculating route…',
 arrivedH: 'You have arrived', arrivedS: 'Walk {n} min to Kozminski University.', parked: 'I parked', itsFull: 'It\'s full', parkedOk: 'Parking timer started. Your spot is marked as taken.',
 sessH: 'Parked at {n}', sessCost: '{c} so far', leaveShare: 'I\'m leaving: share my spot', endSess: 'End without sharing', shared: 'Your spot is now shown to other drivers as free.',
 settings: 'Settings', lang: 'Language', key: 'TomTom key (live traffic & closures)', keyHint: 'Free at developer.tomtom.com. Stored only on this phone.', save: 'Save', keyOk: 'Key saved. Using live traffic.', keyBad: 'This TomTom key did not work. Using routes without live traffic.',
 liveCh: 'Live driver reports', connected: 'Connected · {n} reports in the last 3 h', offline: 'Not connected',
 install: 'Install ParkAI', installS: 'Add ParkAI to your home screen to use it like an app.', installBtn: 'Install app', iosInstall: 'iPhone (Safari): tap Share, then "Add to Home Screen". Android (Chrome): menu ⋮, then "Install app".', installed: 'ParkAI is installed on this device.',
 about: 'About', aboutS: 'ParkAI finds parking near Kozminski University with live traffic, verified prices and rules, road alerts and free spots shared by drivers. Created for the Gen AI for Managers course.', team: 'Team: Alicja Sztembis, Vlada Sidorenko, Kateryna Slokvenko',
 dataS: 'Data: car park facts from Kozminski University and APCOA websites and OpenStreetMap (checked {d}); traffic and incidents from TomTom; routes without a key from OSRM; addresses from TomTom or Photon; live reports from drivers using ParkAI.',
 close: 'Close', tipInstall: 'Install ParkAI on your phone', tipInstallS: 'Open Settings → Install app.', dismiss: 'Dismiss', addrErr: 'Address search is not available right now.', noRes: 'No address found.',
 dur: '{h} h {m} min', durH: '{h} h', durM: '{m} min', simNote: 'Demo: moving along the route',
 s_best: 'Best match', s_cheap: 'Cheapest', s_close: 'Closest', s_space: 'Most space',
 f_free: 'Free of charge', f_campus: 'Campus', f_ev: 'EV charging', f_cov: 'Covered', f_dis: 'Accessible', f_24: '24/7', f_fav: 'Favourites',
 nPlaces: '{n} places · sorted by {s}', nPlace: '1 place · sorted by {s}', noMatch: 'No car park matches these filters.', clearF: 'Clear filters',
 noCovered: 'No covered car park near campus is open to the public: all mapped car parks here are open-air. The multi-storey garage at Jagiellońska 47L is municipal and publishes no public access.',
 evNear: 'EV charger {d} away', evInfo: '{n} charging points {d} from this car park{op} (mapped on OpenStreetMap; operators do not publish chargers).', disN: '{n} accessible spaces', dis1: '1 accessible space', disInfo: 'Spaces for disabled drivers: {n} (mapped on OpenStreetMap).',
 spaceNote: 'By number of spaces; fresh "plenty" or free-spot reports go first.', fav: 'Save to favourites', unfav: 'Remove from favourites', ev: 'EV charging', accessible: 'Accessible parking'
},
pl: {
 from: 'Skąd wyruszasz?', to: 'Akademia Leona Koźmińskiego', gps: 'Użyj mojej lokalizacji', locating: 'Ustalam lokalizację…', gpsErr: 'Lokalizacja niedostępna. Wpisz adres.',
 noStart: 'Skąd wyruszasz?', noStartS: 'Wpisz dowolny adres w Warszawie albo użyj lokalizacji. ParkAI sprawdzi ruch na żywo i pokaże, gdzie zaparkujesz po przyjeździe.',
 driveCampus: 'Dojazd na kampus', arrive: 'przyjazd {t}', liveTT: 'Ruch na żywo · TomTom', noTraffic: 'Bez danych o ruchu · OpenStreetMap', delay: '+{n} min korki', routing: 'Sprawdzam trasy i ruch…',
 stay: 'Postój', h: 'godz.', min: 'min', iam: 'Jestem', student: 'Student / pracownik ALK', visitor: 'Gość',
 bestK: 'Najlepsza opcja na przyjazd o {t}', go: 'Nawiguj', details: 'Szczegóły',
 why_spot: 'Kierowca zgłosił tu wolne miejsce {m} min temu.', why_plenty: 'Kierowcy zgłosili dużo miejsc {m} min temu.', why_none: 'Brak zgłoszeń na żywo; ranking wg czasu dojazdu, dojścia i ceny.',
 alerts: 'Utrudnienia i zasady wjazdu', spotsH: 'Wolne miejsca zgłoszone przez kierowców', spotsNone: 'Brak zgłoszeń wolnych miejsc z ostatnich 20 minut. Gdy wyjeżdżasz, kliknij „Zwalniam miejsce”, żeby następny kierowca mógł je zająć.',
 allH: 'Wszystkie parkingi', sortNote: 'kolejność na Twój przyjazd',
 drive: '{n} min jazdy', walk: '{n} min pieszo', free: 'Gratis', freeQ: 'Gratis*', unknownP: 'Cena ?', forStay: 'za {d}',
 stSpots: '{n} wolne miejsce · {m} min temu', stSpotsN: 'Wolne miejsca: {n} · {m} min temu', st_plenty: 'Dużo miejsc · {m} min temu', st_few: 'Kilka miejsc · {m} min temu', st_full: 'Brak miejsc · {m} min temu', stClosed: 'Wjazd zablokowany · {m} min temu', stNone: 'Brak zgłoszeń',
 maybeTaken: 'może być zajęte, zanim dojedziesz', likelyFree: 'prawdopodobnie wolne, gdy dojedziesz',
 cap: 'Pojemność', capV: '{n} miejsc', capE: '≈{n} miejsc (szacunek z powierzchni na mapie)', capU: 'Brak danych',
 price: 'Cena', hours: 'Godziny', access: 'Dostęp', sources: 'Źródła', checked: 'Sprawdzono {d}', reviews: 'Zdjęcia i opinie w Mapach Google',
 h24: 'Czynny 24/7', h24max: 'Czynny 24/7 · maks. 120 h', road: 'Droga publiczna', open: 'Teren otwarty', unknown: 'Brak danych',
 tar_alk_s: 'Studenci i pracownicy: 3 zł za godzinę do 16:59 (godziny się sumują); noc 17:00–6:59: łącznie 3 zł.', tar_alk_v: 'Goście: 1. godzina 7 zł, potem 10 zł za godzinę do 16:59; noc 17:00–6:59: łącznie 3 zł.',
 tar_gnp: 'Pierwsze 3 godziny gratis po rejestracji tablicy, potem 5 zł za każdą rozpoczętą godzinę.', tar_j82f: '5 zł za każdą rozpoczętą godzinę, maks. 20 zł za dobę.',
 tar_fso: 'Do 1 h gratis; 1–2 h: 3 zł/h; od 2 h: 4 zł/h (taryfa wg OpenStreetMap; sprawdź tablicę).', tar_free: 'Bezpłatny (OpenStreetMap: fee=no).',
 tar_street: 'Poza strefą płatnego parkowania (kończy się na ul. Starzyńskiego), więc zwykle bezpłatnie. Sprawdź znaki.', tar_unknown: 'Opłata nieopublikowana. Sprawdź na miejscu.',
 acc_alk: 'Szlaban: wjazd na tablicę lub kod QR zarejestrowany w myKozminski; goście płacą stawkę dla gości.', acc_gnp: 'Dla wszystkich; zarejestruj tablicę, aby mieć darmowe godziny.', acc_apcoa: 'Dla wszystkich; płatność w automacie lub w aplikacji APCOA FLOW.', acc_public: 'Publiczny',
 k_campus: 'Parking kampusu', k_mall: 'Parking centrum handlowego', k_lot: 'Parking', k_street: 'Parkowanie przy ulicy',
 n_gate: 'Szlaban przy wjeździe', n_gateS: 'Studenci i pracownicy wjeżdżają na tablicę lub kod QR z myKozminski. Goście płacą stawkę dla gości.',
 n_register: 'Zarejestruj tablicę', n_registerS: '3 godziny są gratis tylko po rejestracji tablicy w automacie lub w aplikacji APCOA FLOW.',
 n_works: 'Droga w budowie', n_worksS: 'Droga serwisowa obok kampusu jest oznaczona jako w budowie (jednokierunkowa, 20 km/h).',
 n_site: 'Budowa obok', n_siteS: 'Przy Rozwojowej 8–10A trwa budowa bloków, więc mogą jeździć tam pojazdy budowlane.',
 n_osm: 'Roboty drogowe: {n}', n_osmS: 'Oznaczone w OpenStreetMap jako w budowie.',
 incOn: 'Na trasie do: {n}', incNear: 'W pobliżu kampusu', incDelay: '+{n} min opóźnienia',
 cat: {0:'Utrudnienie',1:'Wypadek',2:'Mgła',3:'Niebezpieczne warunki',4:'Deszcz',5:'Gołoledź',6:'Korek',7:'Zamknięty pas',8:'Droga zamknięta',9:'Roboty drogowe',10:'Wiatr',11:'Podtopienie',14:'Zepsuty pojazd'},
 back: 'Wszystkie parkingi', navHere: 'Nawiguj tutaj', navSpot: 'Nawiguj do tego miejsca', gmaps: 'Mapy Google', waze: 'Waze',
 repH: 'Zgłoś, co widzisz', plenty: 'Dużo miejsc', few: 'Kilka miejsc', full: 'Brak miejsc', leaving: 'Zwalniam miejsce', blocked: 'Wjazd zablokowany', repsH: 'Zgłoszenia z ostatnich 2 godzin', repsNone: 'Brak zgłoszeń. Bądź pierwszy.',
 r_free: 'Wolne miejsce', r_taken: 'Miejsce zajęte', r_level_plenty: 'Dużo miejsc', r_level_few: 'Kilka miejsc', r_level_full: 'Brak miejsc', r_closed: 'Wjazd zablokowany', r_open: 'Znów otwarte', ago: '{m} min temu',
 thanks: 'Dzięki! Inni kierowcy już widzą Twoje zgłoszenie.', sendErr: 'Nie wysłano zgłoszenia. Sprawdź połączenie.', wait: 'Odczekaj chwilę przed kolejnym zgłoszeniem.',
 pinMode: 'Dotknij mapy w miejscu wolnego miejsca.', farLot: 'Nie jesteś na tym parkingu. Dotknij mapy w miejscu wolnego miejsca.',
 navTo: 'Nawigacja do: {n}', inM: 'Za {d}', remain: 'Zostało', eta: 'Przyjazd', status: 'Status', end: 'Zakończ', sim: 'Symuluj jazdę', followGps: 'Śledzę Twoją pozycję GPS',
 targetSpot: 'Jedziesz do wolnego miejsca zgłoszonego {m} min temu (zielony znacznik).', targetEnt: 'Brak zgłoszeń wolnych miejsc, więc ParkAI prowadzi do wjazdu. Zgłoś, co zastaniesz.',
 goEnt: 'Szukaj innego miejsca tutaj', nowFull: '{n}: właśnie zgłoszono brak miejsc.', spotTaken: 'Miejsce, do którego jedziesz, właśnie zostało zajęte.', switchTo: 'Jedź do: {n}', rerouting: 'Przeliczam trasę…',
 arrivedH: 'Jesteś na miejscu', arrivedS: 'Do Akademii Koźmińskiego {n} min pieszo.', parked: 'Zaparkowałem', itsFull: 'Brak miejsc', parkedOk: 'Licznik parkowania włączony. Twoje miejsce oznaczono jako zajęte.',
 sessH: 'Zaparkowano: {n}', sessCost: '{c} do tej pory', leaveShare: 'Wyjeżdżam: udostępnij miejsce', endSess: 'Zakończ bez udostępniania', shared: 'Twoje miejsce jest teraz widoczne dla innych jako wolne.',
 settings: 'Ustawienia', lang: 'Język', key: 'Klucz TomTom (ruch i utrudnienia na żywo)', keyHint: 'Darmowy na developer.tomtom.com. Zapisany tylko na tym telefonie.', save: 'Zapisz', keyOk: 'Klucz zapisany. Ruch na żywo włączony.', keyBad: 'Ten klucz TomTom nie działa. Trasy bez danych o ruchu.',
 liveCh: 'Zgłoszenia kierowców na żywo', connected: 'Połączono · zgłoszenia z 3 h: {n}', offline: 'Brak połączenia',
 install: 'Zainstaluj ParkAI', installS: 'Dodaj ParkAI do ekranu głównego i używaj jak aplikacji.', installBtn: 'Zainstaluj', iosInstall: 'iPhone (Safari): Udostępnij → „Do ekranu początkowego”. Android (Chrome): menu ⋮ → „Zainstaluj aplikację”.', installed: 'ParkAI jest zainstalowany na tym urządzeniu.',
 about: 'O aplikacji', aboutS: 'ParkAI pomaga znaleźć parking przy Akademii Koźmińskiego: ruch na żywo, sprawdzone ceny i zasady, utrudnienia i wolne miejsca zgłaszane przez kierowców. Projekt na kurs Gen AI for Managers.', team: 'Zespół: Alicja Sztembis, Vlada Sidorenko, Kateryna Slokvenko',
 dataS: 'Dane: informacje o parkingach ze stron Akademii Koźmińskiego i APCOA oraz z OpenStreetMap (sprawdzono {d}); ruch i utrudnienia z TomTom; trasy bez klucza z OSRM; adresy z TomTom lub Photon; zgłoszenia od kierowców korzystających z ParkAI.',
 close: 'Zamknij', tipInstall: 'Zainstaluj ParkAI na telefonie', tipInstallS: 'Ustawienia → Zainstaluj.', dismiss: 'Ukryj', addrErr: 'Wyszukiwanie adresów jest teraz niedostępne.', noRes: 'Nie znaleziono adresu.',
 dur: '{h} godz. {m} min', durH: '{h} godz.', durM: '{m} min', simNote: 'Demo: jazda po trasie',
 s_best: 'Najlepsze', s_cheap: 'Najtańsze', s_close: 'Najbliżej', s_space: 'Najwięcej miejsc',
 f_free: 'Bezpłatne', f_campus: 'Kampus', f_ev: 'Ładowarka EV', f_cov: 'Zadaszone', f_dis: 'Dla niepełnosprawnych', f_24: '24/7', f_fav: 'Ulubione',
 nPlaces: 'Miejsca: {n} · kolejność: {s}', nPlace: '1 miejsce · kolejność: {s}', noMatch: 'Żaden parking nie spełnia tych filtrów.', clearF: 'Wyczyść filtry',
 noCovered: 'Przy kampusie nie ma zadaszonego parkingu dostępnego publicznie: wszystkie parkingi na mapie są otwarte. Wielopoziomowy garaż przy Jagiellońskiej 47L jest miejski i nie publikuje zasad dostępu.',
 evNear: 'Ładowarka EV {d} stąd', evInfo: 'Punkty ładowania: {n}, {d} od parkingu{op} (wg OpenStreetMap; operatorzy nie publikują ładowarek).', disN: 'Miejsca dla niepełnosprawnych: {n}', dis1: '1 miejsce dla niepełnosprawnych', disInfo: 'Miejsca dla osób z niepełnosprawnością: {n} (wg OpenStreetMap).',
 spaceNote: 'Wg liczby miejsc; najpierw świeże zgłoszenia „dużo miejsc” lub wolnych miejsc.', fav: 'Dodaj do ulubionych', unfav: 'Usuń z ulubionych', ev: 'Ładowanie EV', accessible: 'Miejsca dla niepełnosprawnych'
}};
const store = (() => { try { return JSON.parse(localStorage.getItem('parkai.app.v1')) || {}; } catch (e) { return {}; } })();
const S = {
 lang: store.lang || ((navigator.language || '').toLowerCase().startsWith('pl') ? 'pl' : 'en'),
 who: store.who || 'student', stay: store.stay || 120, key: store.key || '', start: store.start || null,
 routes: {}, incidents: [], notices: (window.NOTICES || []).slice(), reports: [], seen: new Set(), sel: null, nav: null,
 sort: store.sort || 'best', filt: new Set(store.filt || []), favs: new Set(store.favs || []),
 session: store.session || null, live: false, lastSend: 0, ttBad: false, pin: null, tipHidden: !!store.tipHidden, gps: null
};
function persist() { try { localStorage.setItem('parkai.app.v1', JSON.stringify({ lang: S.lang, who: S.who, stay: S.stay, key: S.key, start: S.start, session: S.session, tipHidden: S.tipHidden, sort: S.sort, filt: [...S.filt], favs: [...S.favs] })); } catch (e) {} }
function t(k, v) { let s = T[S.lang][k] ?? T.en[k] ?? k; if (v && typeof s === 'string') for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; }
const KEY = () => S.ttBad ? '' : (S.key || CFG.tomtomKey || '');
const hm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
const ago = at => Math.max(1, Math.round((Date.now() - at) / 6e4));
const nf = () => new Intl.NumberFormat(S.lang === 'pl' ? 'pl-PL' : 'en-GB', { maximumFractionDigits: 2 });
const zl = v => v == null ? t('unknownP') : v === 0 ? t('free') : nf().format(v) + ' zł';
const dur = m => { const h = Math.floor(m / 60), r = m % 60; return h && r ? t('dur', { h, m: r }) : h ? t('durH', { h }) : t('durM', { m: r }); };
const fmtD = m => m >= 1000 ? (m / 1000).toFixed(1).replace('.', S.lang === 'pl' ? ',' : '.') + ' km' : Math.round(m / 10) * 10 + ' m';
const lotName = l => l.n[S.lang === 'pl' ? 1 : 0];
const lotById = id => LOTS.find(l => l.id === id);
const walkMin = l => Math.max(1, Math.round(GEO[l.id].walkM / 75));
const IC = {
 warn: '<svg class="i" viewBox="0 0 24 24"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>',
 car: '<svg class="i" viewBox="0 0 24 24"><path d="M5 16v-5l2-5h10l2 5v5M3 16h18v3h-3M6 19H3M7 13h.01M17 13h.01"/></svg>',
 walk: '<svg class="i" viewBox="0 0 24 24"><circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v3M8 12l2-4 4 1 2 3 2 1M10 8l-1 5"/></svg>',
 spark: '<svg class="i" viewBox="0 0 24 24"><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>',
 back: '<svg class="i" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
 nav: '<svg class="i" viewBox="0 0 24 24"><path d="M3 11l18-8-8 18-2-8z"/></svg>',
 clock: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 cone: '<svg viewBox="0 0 24 24"><path d="M9 4h6l4 16H5zM7 12h10"/></svg>',
 stop: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 jam: '<svg viewBox="0 0 24 24"><path d="M4 12h16M4 7h10M4 17h7"/></svg>'
};

/* ---------------- prices (official tariffs) ---------------- */
function alkCost(arr, mins, student) {
 let c = 0, dayH = 0, tt = arr.getTime(), nightKey = null; const end = tt + mins * 6e4;
 while (tt < end) {
  const d = new Date(tt), h = d.getHours();
  if (h >= 7 && h < 17) { dayH++; c += student ? 3 : (dayH === 1 ? 7 : 10); tt += 36e5; }
  else { const nd = new Date(d); if (h < 7) nd.setDate(nd.getDate() - 1); const key = nd.toDateString(); if (key !== nightKey) { c += 3; nightKey = key; }
   const nx = new Date(d); if (h >= 17) nx.setDate(nx.getDate() + 1); nx.setHours(7, 0, 0, 0); tt = nx.getTime(); }
 }
 return c;
}
function price(l, arr, mins) {
 switch (l.tariff) {
  case 'alk': return { v: alkCost(arr, mins, S.who === 'student') };
  case 'gnp': return { v: mins <= 180 ? 0 : Math.ceil((mins - 180) / 60) * 5 };
  case 'j82f': { const d = Math.floor(mins / 1440), r = mins % 1440; return { v: d * 20 + Math.min(20, Math.ceil(r / 60) * 5) }; }
  case 'fso': return { v: mins < 60 ? 0 : mins < 120 ? 3 * Math.ceil(mins / 60) : 4 * Math.ceil(mins / 60) };
  case 'free': return { v: 0 };
  case 'street': return { v: 0, q: true };
  default: return { v: null };
 }
}
const tariffText = l => l.tariff === 'alk' ? t(S.who === 'student' ? 'tar_alk_s' : 'tar_alk_v') : t('tar_' + l.tariff);

/* ---------------- network helpers ---------------- */
async function getJSON(u, opt) { const r = await fetch(u, opt); if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; } return r.json(); }
async function pool(tasks, n) { let i = 0; const run = async () => { while (i < tasks.length) { const k = i++; await tasks[k](); } }; await Promise.all(Array.from({ length: n }, run)); }

/* geocoding */
async function geocode(q) {
 const lng = S.lang === 'pl' ? 'pl-PL' : 'en-GB';
 if (KEY()) {
  try {
   const r = await getJSON(`https://api.tomtom.com/search/2/search/${encodeURIComponent(q)}.json?key=${KEY()}&countrySet=PL&lat=52.2715&lon=21.014&limit=6&typeahead=true&language=${lng}`);
   return r.results.map(x => ({ label: x.poi && x.poi.name ? x.poi.name : x.address.freeformAddress, sub: x.poi && x.poi.name ? x.address.freeformAddress : (x.address.municipality || ''), lat: x.position.lat, lon: x.position.lon }));
  } catch (e) { if (e.status === 403 || e.status === 401) keyFailed(); }
 }
 const r = await getJSON(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=52.2715&lon=21.014&limit=6&bbox=20.6,51.9,21.6,52.6`);
 return r.features.map(f => { const p = f.properties, st = p.street ? p.street + (p.housenumber ? ' ' + p.housenumber : '') : ''; const main = p.name && p.name !== p.street ? p.name : (st || p.name || '');
  return { label: main, sub: [p.name && p.name !== p.street ? st : '', p.district || p.city || ''].filter(Boolean).join(', '), lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0] }; });
}
async function reverse(lat, lon) {
 try {
  if (KEY()) { const r = await getJSON(`https://api.tomtom.com/search/2/reverseGeocode/${lat},${lon}.json?key=${KEY()}&language=${S.lang === 'pl' ? 'pl-PL' : 'en-GB'}`); const a = r.addresses[0]; if (a) return a.address.freeformAddress; }
  const r = await getJSON(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}`); const p = r.features[0].properties; return [p.street ? p.street + (p.housenumber ? ' ' + p.housenumber : '') : p.name, p.city].filter(Boolean).join(', ');
 } catch (e) { return lat.toFixed(5) + ', ' + lon.toFixed(5); }
}
function keyFailed() { if (!S.ttBad) { S.ttBad = true; toast(t('keyBad')); } }

/* routing: TomTom (live traffic) with OSRM fallback */
async function route(a, b) {
 if (KEY()) {
  try {
   const lng = S.lang === 'pl' ? 'pl-PL' : 'en-GB';
   const r = await getJSON(`https://api.tomtom.com/routing/1/calculateRoute/${a.lat},${a.lon}:${b.lat},${b.lon}/json?key=${KEY()}&traffic=true&travelMode=car&routeType=fastest&instructionsType=text&language=${lng}`);
   const rt = r.routes[0], pts = [];
   for (const l of rt.legs) for (const p of l.points) pts.push([p.latitude, p.longitude]);
   const ins = ((rt.guidance && rt.guidance.instructions) || []).map(i => ({ off: i.routeOffsetInMeters, txt: i.message, man: i.maneuver || '' }));
   return { sec: rt.summary.travelTimeInSeconds, delay: rt.summary.trafficDelayInSeconds || 0, m: rt.summary.lengthInMeters, pts, ins, live: true };
  } catch (e) { if (e.status === 403 || e.status === 401) keyFailed(); else if (e.status !== 400) throw e; }
 }
 const r = await getJSON(`https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=full&geometries=geojson&steps=true`);
 const rt = r.routes[0]; const pts = rt.geometry.coordinates.map(c => [c[1], c[0]]); const ins = []; let off = 0;
 for (const s of rt.legs[0].steps) { ins.push({ off, txt: osrmText(s), man: (s.maneuver.type + ' ' + (s.maneuver.modifier || '')).trim() }); off += s.distance; }
 return { sec: rt.duration, delay: 0, m: rt.distance, pts, ins, live: false };
}
function osrmText(s) {
 const m = s.maneuver, n = s.name || (S.lang === 'pl' ? 'droga bez nazwy' : 'unnamed road'), mod = m.modifier || 'straight', en = S.lang !== 'pl';
 const dirs = en ? { left: 'Turn left', right: 'Turn right', 'slight left': 'Keep left', 'slight right': 'Keep right', 'sharp left': 'Turn sharp left', 'sharp right': 'Turn sharp right', straight: 'Continue', uturn: 'Make a U-turn' }
  : { left: 'Skręć w lewo', right: 'Skręć w prawo', 'slight left': 'Trzymaj się lewej', 'slight right': 'Trzymaj się prawej', 'sharp left': 'Skręć ostro w lewo', 'sharp right': 'Skręć ostro w prawo', straight: 'Jedź prosto', uturn: 'Zawróć' };
 if (m.type === 'depart') return (en ? 'Start on ' : 'Ruszaj: ') + n;
 if (m.type === 'arrive') return en ? 'You have arrived' : 'Jesteś na miejscu';
 if (m.type === 'roundabout' || m.type === 'rotary') return en ? `At the roundabout take exit ${m.exit || 1} onto ${n}` : `Na rondzie zjazd ${m.exit || 1}: ${n}`;
 return (dirs[mod] || dirs.straight) + (en ? ' onto ' : ': ') + n;
}
const lotTarget = l => { const g = GEO[l.id]; return g.entrance && l.kind !== 'street' ? { lat: g.entrance.lat, lon: g.entrance.lon } : { lat: g.c[0], lon: g.c[1] }; };

async function computeRoutes() {
 if (!S.start) return;
 S.routing = true; S.routes = {}; render();
 const tasks = LOTS.map(l => async () => { try { S.routes[l.id] = await route(S.start, lotTarget(l)); } catch (e) { S.routes[l.id] = null; } });
 await pool(tasks, 3);
 S.routing = false; S.routedAt = Date.now();
 await loadIncidents(); matchIncidents(); render(); drawSel(); fitTrip();
}

/* live incidents (TomTom) */
async function loadIncidents() {
 S.incidents = [];
 if (!KEY() || !S.start) return;
 const lats = [S.start.lat, DEST.lat], lons = [S.start.lon, DEST.lon];
 const bb = [Math.min(...lons) - .01, Math.min(...lats) - .01, Math.max(...lons) + .01, Math.max(...lats) + .01].map(v => v.toFixed(5)).join(',');
 const fields = '{incidents{type,geometry{type,coordinates},properties{id,iconCategory,magnitudeOfDelay,events{description},startTime,endTime,from,to,length,delay}}}';
 try {
  const r = await getJSON(`https://api.tomtom.com/traffic/services/5/incidentDetails?key=${KEY()}&bbox=${bb}&fields=${encodeURIComponent(fields)}&language=${S.lang === 'pl' ? 'pl-PL' : 'en-GB'}&timeValidityFilter=present`);
  S.incidents = (r.incidents || []).map(i => {
   const g = i.geometry, cs = g.type === 'Point' ? [g.coordinates] : g.coordinates;
   return { id: i.properties.id, cat: i.properties.iconCategory, pts: cs.map(c => [c[1], c[0]]), desc: (i.properties.events || []).map(e => e.description).join(', '),
    from: i.properties.from, to: i.properties.to, delay: i.properties.delay || 0, mag: i.properties.magnitudeOfDelay || 0, lots: new Set(), near: false };
  });
 } catch (e) { if (e.status === 403 || e.status === 401) keyFailed(); }
}
function matchIncidents() {
 for (const inc of S.incidents) {
  inc.lots.clear(); inc.near = inc.pts.some(p => dm(p, [DEST.lat, DEST.lon]) < 700);
  for (const l of LOTS) { const r = S.routes[l.id]; if (!r) continue;
   if (inc.pts.some(p => r.pts.some((q, k) => k % 2 === 0 && dm(p, q) < 45))) inc.lots.add(l.id); }
 }
}
const relevantInc = () => S.incidents.filter(i => i.lots.size || i.near).sort((a, b) => (b.cat === 8) - (a.cat === 8) || b.delay - a.delay);

/* mapped works near campus from OpenStreetMap (live query, falls back to the built-in snapshot) */
async function loadOsmWorks() {
 const q = `[out:json][timeout:20];(way["highway"="construction"](around:1500,${DEST.lat},${DEST.lon});way["highway"]["access:conditional"](around:1500,${DEST.lat},${DEST.lon}););out tags center 40;`;
 try {
  const r = await getJSON('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(q));
  const live = r.elements.filter(e => e.center).map(e => ({ lat: e.center.lat, lon: e.center.lon, k: 'osm', name: e.tags.name || (e.tags.construction ? e.tags.construction : ''), src: 'https://www.openstreetmap.org/way/' + e.id, osm: e.id }));
  const keep = S.notices.filter(n => n.k !== 'works' && n.k !== 'osm');
  S.notices = keep.concat(live.map(n => n.osm === 252753618 ? { ...n, k: 'works', lot: 'alk' } : n));
  render(); drawMarkers();
 } catch (e) { /* keep snapshot */ }
}

/* ---------------- live driver reports (ntfy.sh channel) ---------------- */
// ?ch=name uses a separate practice channel (for rehearsing a demo without affecting real reports)
const RSRV = CFG.reportsServer || 'https://ntfy.sh', CH = (new URLSearchParams(location.search).get('ch') || '').replace(/[^\w-]/g, '').slice(0, 40);
const TOPIC = CH ? CFG.reportsTopic + '-' + CH : CFG.reportsTopic;
const TYPES = ['free', 'taken', 'level', 'closed', 'open'];
function ingest(ev) {
 if (!ev || ev.event !== 'message' || S.seen.has(ev.id)) return;
 let m; try { m = JSON.parse(ev.message); } catch (e) { return; }
 if (!m || m.v !== 1 || !TYPES.includes(m.t) || !lotById(m.lot)) return;
 if (m.t === 'level' && !['plenty', 'few', 'full'].includes(m.lvl)) return;
 if (m.lat != null && (typeof m.lat !== 'number' || typeof m.lon !== 'number' || dm([m.lat, m.lon], [DEST.lat, DEST.lon]) > 3000)) return;
 S.seen.add(ev.id);
 if (m.nonce) { const i = S.reports.findIndex(r => r.nonce === m.nonce); if (i >= 0) S.reports.splice(i, 1); }
 S.reports.push({ t: m.t, lot: m.lot, lvl: m.lvl, lat: m.lat, lon: m.lon, at: Math.min(Date.now(), ev.time * 1000), nonce: m.nonce });
 onReportsChanged(m);
}
async function loadReports() {
 if (!TOPIC) return;
 try {
  const txt = await (await fetch(`${RSRV}/${TOPIC}/json?poll=1&since=3h`)).text();
  txt.split('\n').filter(Boolean).forEach(l => { try { ingest(JSON.parse(l)); } catch (e) {} });
  S.live = true;
 } catch (e) { S.live = false; }
 try {
  const es = new EventSource(`${RSRV}/${TOPIC}/sse`);
  es.onopen = () => { S.live = true; };
  es.onerror = () => { S.live = false; };
  es.onmessage = e => { try { ingest(JSON.parse(e.data)); } catch (x) {} };
 } catch (e) {}
 render(); drawMarkers();
}
async function publish(m) {
 if (Date.now() - S.lastSend < 15000) { toast(t('wait')); return false; }
 S.lastSend = Date.now();
 const nonce = Math.random().toString(36).slice(2, 10), msg = { v: 1, ...m, nonce };
 S.reports.push({ ...m, at: Date.now(), nonce }); onReportsChanged(msg);
 try { const r = await fetch(`${RSRV}/${TOPIC}`, { method: 'POST', body: JSON.stringify(msg) }); if (!r.ok) throw 0; toast(t('thanks')); return true; }
 catch (e) { toast(t('sendErr')); return false; }
}
let rcTimer = 0;
function onReportsChanged(m) { clearTimeout(rcTimer); rcTimer = setTimeout(() => { render(); drawMarkers(); navWatch(m); }, 150); }
function freeSpots() {
 const now = Date.now(), R = S.reports;
 return R.filter(r => r.t === 'free' && r.lat != null && now - r.at < 20 * 6e4 &&
  !R.some(x => x.t === 'taken' && x.at > r.at && x.lat != null && dm([x.lat, x.lon], [r.lat, r.lon]) < 12)).sort((a, b) => b.at - a.at);
}
function lotStatus(id, drive) {
 const now = Date.now(), R = S.reports.filter(r => r.lot === id);
 const cl = R.filter(r => (r.t === 'closed' || r.t === 'open') && now - r.at < 3 * 36e5).sort((a, b) => b.at - a.at)[0];
 if (cl && cl.t === 'closed') return { k: 'closed', c: 'bad', pen: 100, txt: t('stClosed', { m: ago(cl.at) }) };
 const sp = freeSpots().filter(s => s.lot === id);
 if (sp.length) { const aa = ago(sp[0].at) + drive; return { k: 'spots', c: aa <= 10 ? 'ok' : 'mid', pen: aa <= 10 ? -8 : -3, txt: t(sp.length > 1 ? 'stSpotsN' : 'stSpots', { n: sp.length, m: ago(sp[0].at) }), spots: sp, at: sp[0].at }; }
 const lv = R.filter(r => r.t === 'level' && now - r.at < 45 * 6e4).sort((a, b) => b.at - a.at);
 if (lv.length) { const r = lv[0], aa = ago(r.at) + drive, c = { plenty: 'ok', few: 'mid', full: 'bad' }[r.lvl];
  const pen = r.lvl === 'plenty' ? -2 : r.lvl === 'few' ? 6 : (aa < 30 ? 35 : 15); return { k: r.lvl, c, pen, txt: t('st_' + r.lvl, { m: ago(r.at) }), at: r.at }; }
 return { k: 'none', c: 'gray', pen: 0, txt: t('stNone') };
}

/* ---------------- evaluation ---------------- */
function evalLot(l) {
 const r = S.routes[l.id], drive = r ? Math.max(1, Math.ceil(r.sec / 60)) : null, walk = walkMin(l);
 const arr = new Date(Date.now() + (drive || 0) * 6e4), pr = price(l, arr, S.stay), st = lotStatus(l.id, drive || 0);
 const inc = S.incidents.filter(i => i.lots.has(l.id));
 const score = (drive ?? 20) + walk * 1.3 + (pr.v == null ? 3 : pr.v * .5) + (pr.q ? 1 : 0) + st.pen;
 return { l, r, drive, walk, arr, pr, st, inc, score };
}
const evalAll = () => LOTS.map(evalLot).sort((a, b) => a.score - b.score);

/* ---------------- sort & filters (verified attributes only) ---------------- */
const SORTS = ['best', 'cheap', 'close', 'space'], FILTERS = ['free', 'campus', 'ev', 'cov', 'dis', '24', 'fav'];
function evNear(l) { // nearest mapped charging point within 300 m of the car park
 let best = null; for (const p of window.EVPTS || []) { const d = dm([p.lat, p.lon], GEO[l.id].c); if (d <= 300 && (!best || d < best.d)) best = { ...p, d }; } return best;
}
const disCount = l => (window.ACCESSIBLE || {})[l.id];
function passes(e, f) {
 const l = e.l;
 switch (f) {
  case 'free': return e.pr.v === 0;
  case 'campus': return l.kind === 'campus';
  case 'ev': return !!evNear(l);
  case 'cov': return false; // no public covered car park near campus (all mapped car parks are open-air)
  case 'dis': return disCount(l) > 0;
  case '24': return l.hours === 'h24' || l.hours === 'h24max';
  case 'fav': return S.favs.has(l.id);
 }
 return true;
}
const liveRank = e => e.st.k === 'spots' ? 0 : e.st.k === 'plenty' ? 1 : e.st.k === 'full' || e.st.k === 'closed' ? 3 : 2;
function listed() {
 let E = LOTS.map(evalLot).filter(e => [...S.filt].every(f => passes(e, f)));
 const cmp = {
  best: (a, b) => a.score - b.score,
  cheap: (a, b) => (a.pr.v ?? 1e9) - (b.pr.v ?? 1e9) || a.score - b.score,
  close: (a, b) => a.walk - b.walk || a.score - b.score,
  space: (a, b) => liveRank(a) - liveRank(b) || (b.l.cap ?? -1) - (a.l.cap ?? -1)
 }[S.sort] || ((a, b) => a.score - b.score);
 return E.sort(cmp);
}

/* ---------------- map ---------------- */
let map, tiles, lotLayers = {}, pins = {}, spotLayer, incLayer, routeLayers = [], startM, destM, carM, gpsM;
const dark = () => matchMedia('(prefers-color-scheme: dark)').matches;
function initMap() {
 map = L.map('map', { zoomControl: false, attributionControl: false }).setView([DEST.lat, DEST.lon], 15);
 L.control.attribution({ position: 'topright', prefix: false }).addTo(map);
 setTiles(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', setTiles);
 map.createPane('lotP').style.zIndex = 410; map.createPane('routeP').style.zIndex = 430;
 for (const l of LOTS) {
  lotLayers[l.id] = L.polygon(GEO[l.id].poly, { pane: 'lotP', weight: 2, fillOpacity: .22 }).addTo(map).on('click', e => { if (S.pin) return; L.DomEvent.stop(e); openLot(l.id); });
  pins[l.id] = L.marker(GEO[l.id].c, { icon: L.divIcon({ className: 'lp', iconSize: [0, 0], html: `<div class="pin"><i>P</i><b></b></div>` }), title: lotName(l), keyboard: true }).addTo(map).on('click', () => { if (!S.pin) openLot(l.id); });
 }
 spotLayer = L.layerGroup().addTo(map); incLayer = L.layerGroup().addTo(map);
 destM = L.marker([DEST.lat, DEST.lon], { interactive: false, zIndexOffset: 900, icon: L.divIcon({ className: 'lp', iconSize: [0, 0], html: `<div class="dst"><div>${esc(DEST[S.lang])}</div></div>` }) }).addTo(map);
 map.on('click', e => { if (S.pin) placePin(e.latlng); });
 const far = () => $('#map').classList.toggle('far', map.getZoom() < 15); map.on('zoomend', far); far();
}
function setTiles() {
 if (tiles) map.removeLayer(tiles);
 tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, className: 'osmt',
  attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
}
function cssColor(v) { const e = document.createElement('i'); e.style.color = `var(--${v})`; document.body.appendChild(e); const c = getComputedStyle(e).color; e.remove(); return c; }
function drawMarkers() {
 if (!map) return;
 const EA = evalAll(), bestId = EA[0] && EA[0].l.id, E = Object.fromEntries(EA.map(e => [e.l.id, e])), C ={ ok: cssColor('ok'), mid: cssColor('mid'), bad: cssColor('bad'), gray: cssColor('gray') };
 for (const l of LOTS) {
  const e = E[l.id], col = C[e.st.c], on = [...S.filt].every(f => passes(e, f));
  lotLayers[l.id].setStyle({ color: col, fillColor: col, fillOpacity: !on ? .05 : S.sel === l.id ? .4 : .2, opacity: on ? 1 : .25 });
  const el = pins[l.id].getElement(); if (!el) continue; const p = el.querySelector('.pin'); p.classList.toggle('off', !on);
  p.style.setProperty('--c', col); p.classList.toggle('sel', S.sel === l.id); p.classList.toggle('best', l.id === (S.sel || bestId));
  p.querySelector('b').textContent = e.pr.v == null ? '?' : e.pr.v === 0 ? t('free') : Math.round(e.pr.v) + ' zł';
 }
 spotLayer.clearLayers();
 for (const s of freeSpots()) L.marker([s.lat, s.lon], { zIndexOffset: 1200, title: t('r_free'), icon: L.divIcon({ className: 'lp', iconSize: [0, 0], html: '<div class="fspot"></div>' }) })
  .on('click', () => { if (!S.nav) startNav(lotById(s.lot), s); }).addTo(spotLayer);
 incLayer.clearLayers();
 for (const i of relevantInc()) { const c = i.cat === 8 ? 'bad' : i.cat === 9 || i.cat === 7 ? 'mid' : 'mid'; const ic = i.cat === 8 ? IC.stop : i.cat === 9 ? IC.cone : IC.jam;
  L.marker(i.pts[Math.floor(i.pts.length / 2)], { title: t('cat')[i.cat] || '', icon: L.divIcon({ className: 'lp', iconSize: [0, 0], html: `<div class="inc" style="--c:var(--${c})">${ic}</div>` }) }).addTo(incLayer);
  if (i.pts.length > 1) L.polyline(i.pts, { color: C[c === 'bad' ? 'bad' : 'mid'], weight: 6, opacity: .7, dashArray: '2 8', interactive: false }).addTo(incLayer); }
 for (const n of S.notices) if (n.k === 'works' || n.k === 'osm') L.marker([n.lat, n.lon], { title: t('n_works'), icon: L.divIcon({ className: 'lp', iconSize: [0, 0], html: `<div class="inc" style="--c:var(--mid)">${IC.cone}</div>` }) }).addTo(incLayer);
 if (S.start) { const ll = [S.start.lat, S.start.lon]; if (!startM) startM = L.marker(ll, { interactive: false, icon: L.divIcon({ className: 'lp', iconSize: [0, 0], html: '<div class="me"></div>' }) }).addTo(map); else startM.setLatLng(ll); }
}
function clearRoute() { routeLayers.forEach(x => map.removeLayer(x)); routeLayers = []; }
function drawRoute(pts, walkPath) {
 clearRoute(); const acc = cssColor('acc2');
 if (pts && pts.length) { routeLayers.push(L.polyline(pts, { pane: 'routeP', color: '#fff', weight: 10, opacity: .95, interactive: false }).addTo(map));
  routeLayers.push(L.polyline(pts, { pane: 'routeP', color: acc, weight: 6, interactive: false }).addTo(map)); }
 if (walkPath) routeLayers.push(L.polyline(walkPath, { pane: 'routeP', color: dark() ? '#e9ecf2' : '#25272d', weight: 4, dashArray: '1 8', lineCap: 'round', interactive: false }).addTo(map));
}
function drawSel() { if (S.nav) return; if (!S.sel) { clearRoute(); return; } const r = S.routes[S.sel]; drawRoute(r && r.pts, GEO[S.sel].walkPath); }
function sheetH() { return $('#sheet').getBoundingClientRect().height; }
function fitPts(pts, maxZ = 17) { if (!pts.length) return; map.fitBounds(pts, { paddingTopLeft: [30, 140], paddingBottomRight: [30, sheetH() + 20], maxZoom: maxZ }); }
function fitTrip() {
 if (S.nav || S.sel) return; const pts = [[DEST.lat, DEST.lon]]; if (S.start) pts.push([S.start.lat, S.start.lon]);
 const E = evalAll(); E.slice(0, 3).forEach(e => pts.push(GEO[e.l.id].c));
 const b = E[0]; if (S.start && b && b.r) drawRoute(b.r.pts, GEO[b.l.id].walkPath); fitPts(pts);
}

/* ---------------- views ---------------- */
function render() { if (S.nav) return renderNav(); if (S.sel) return renderLot(); renderHome(); }
function stayCtl() {
 const h = Math.floor(S.stay / 60), m = S.stay % 60;
 return `<div class="stay"><input id="stH" type="number" inputmode="numeric" min="0" max="120" value="${h}" aria-label="${esc(t('stay'))} ${esc(t('h'))}"><span>${esc(t('h'))}</span><input id="stM" type="number" inputmode="numeric" min="0" max="59" step="5" value="${m}" aria-label="${esc(t('stay'))} ${esc(t('min'))}"><span>${esc(t('min'))}</span></div>`;
}
function alertsHtml(list) {
 return list.map(a => `<div class="alert" style="--c:var(--${a.c})">${IC.warn}<div><b>${esc(a.h)}</b>${esc(a.s)}${a.src ? ` <a href="${esc(a.src)}" target="_blank" rel="noopener" style="color:var(--acc2)">↗</a>` : ''}</div></div>`).join('');
}
function incAlerts(filterLot) {
 return relevantInc().filter(i => !filterLot || i.lots.has(filterLot)).slice(0, 6).map(i => {
  const where = i.lots.size ? t('incOn', { n: [...i.lots].map(id => lotName(lotById(id))).slice(0, 2).join(', ') }) : t('incNear');
  return { c: i.cat === 8 ? 'bad' : 'mid', h: (t('cat')[i.cat] || t('cat')[0]) + (i.from ? ': ' + i.from : '') + (i.to && i.to !== i.from ? ' → ' + i.to : ''),
   s: [i.desc, where, i.delay > 60 ? t('incDelay', { n: Math.round(i.delay / 60) }) : ''].filter(Boolean).join(' · ') };
 });
}
function noticeAlerts(lotId) {
 return S.notices.filter(n => !lotId || n.lot === lotId).map(n => n.k === 'osm' ? { c: 'mid', h: t('n_osm', { n: n.name || '—' }), s: t('n_osmS'), src: n.src }
  : { c: n.k === 'gate' || n.k === 'register' ? 'acc' : 'mid', h: t('n_' + n.k), s: t('n_' + n.k + 'S'), src: n.src });
}
function sessionHtml() {
 if (!S.session) return '';
 const l = lotById(S.session.lot); if (!l) return '';
 const mins = Math.max(1, Math.round((Date.now() - S.session.t) / 6e4)), c = price(l, new Date(S.session.t), mins).v;
 return `<div class="card" style="margin-bottom:12px"><div style="display:flex;gap:10px;align-items:center">${IC.clock}<div style="flex:1"><b>${esc(t('sessH', { n: lotName(l) }))}</b><div class="sub"><span class="num" data-u="sess">${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}</span> · ${esc(t('sessCost', { c: zl(c) }))}</div></div></div>
  <div class="row2" style="margin-top:10px"><button class="btn sm ok" data-a="leaveShare">${esc(t('leaveShare'))}</button><button class="btn sm" data-a="endSess">${esc(t('endSess'))}</button></div></div>`;
}
function lotCard(e) {
 const l = e.l, ev = evNear(l), dc = disCount(l), fav = S.favs.has(l.id);
 return `<div class="card lot" data-lot="${l.id}" role="button" tabindex="0" aria-label="${esc(lotName(l))}">
  <div><h3>${esc(lotName(l))}<button class="star" data-fav="${l.id}" aria-pressed="${fav}" aria-label="${esc(t(fav ? 'unfav' : 'fav'))}">${fav ? '★' : '☆'}</button></h3><div class="sub">${esc(t('k_' + l.kind))} · ${esc(l.addr)}</div></div>
  <div class="price">${esc(e.pr.v == null ? '?' : e.pr.q ? t('freeQ') : zl(e.pr.v))}<small>${esc(t('forStay', { d: dur(S.stay) }))}</small></div>
  <div class="meta">${e.drive != null ? `<span>${IC.car}${esc(t('drive', { n: e.drive }))}</span>` : ''}<span>${IC.walk}${esc(t('walk', { n: e.walk }))}</span></div>
  <div class="tags"><span class="chip c-${e.st.c}">${esc(e.st.txt)}</span>${e.inc.length ? `<span class="chip c-${e.inc.some(i => i.cat === 8) ? 'bad' : 'mid'}">${IC.warn.replace('class="i"', 'class="i" style="width:13px;height:13px"')}${esc(t('cat')[e.inc[0].cat] || '')}</span>` : ''}${l.id === 'alk' ? `<span class="chip c-acc">QR / ${S.lang === 'pl' ? 'tablica' : 'plate'}</span>` : ''}${ev ? `<span class="chip c-acc">⚡ ${esc(t('evNear', { d: fmtD(ev.d) }))}</span>` : ''}${dc > 0 ? `<span class="chip c-acc">♿ ${esc(dc === 1 ? t('dis1') : t('disN', { n: dc }))}</span>` : ''}</div>
 </div>`;
}
function listControls(n) {
 return `<div class="seg sorts" role="group" aria-label="Sort">${SORTS.map(s => `<button data-sort="${s}" aria-pressed="${S.sort === s}">${esc(t('s_' + s))}</button>`).join('')}</div>
 <div class="fchips">${FILTERS.map(f => `<button class="fchip" data-filt="${f}" aria-pressed="${S.filt.has(f)}">${esc(t('f_' + f))}</button>`).join('')}</div>
 <div class="sub" style="margin:8px 2px 0">${esc(t(n === 1 ? 'nPlace' : 'nPlaces', { n, s: t('s_' + S.sort).toLowerCase() }))}${S.sort === 'space' ? '. ' + esc(t('spaceNote')) : ''}</div>`;
}
function renderHome() {
 const E = evalAll(), FL = listed(), campus = S.routes.alk;
 const b = S.filt.size ? FL.slice().sort((x, y) => x.score - y.score)[0] : E[0];
 let h = sessionHtml();
 if (!S.start) {
  h += `<div class="card" style="background:var(--soft);border:0"><h2 style="margin:0 0 6px;font-size:22px">${esc(t('noStart'))}</h2><p class="sub" style="margin:0 0 12px">${esc(t('noStartS'))}</p><button class="btn pri" data-a="gps" style="width:100%">${esc(t('gps'))}</button></div>`;
 } else {
  const live = campus && campus.live;
  h += `<div class="trip"><div><div class="sub">${esc(t('driveCampus'))}</div>${S.routing && !campus ? `<b>${esc(t('routing'))}</b>` : campus ? `<b class="num">${Math.ceil(campus.sec / 60)} min</b> <span class="sub">· ${esc(t('arrive', { t: hm(new Date(Date.now() + campus.sec * 1000)) }))}</span><div class="sub" style="margin-top:3px">${esc(live ? t('liveTT') : t('noTraffic'))}${campus.delay > 60 ? ` · <b style="color:var(--mid)">${esc(t('delay', { n: Math.round(campus.delay / 60) }))}</b>` : ''}</div>` : '—'}</div></div>`;
  h += `<div class="stayrow"><span>${esc(t('stay'))}</span>${stayCtl()}</div>`;
 }
 h += `<div style="margin-top:10px" class="seg" role="group" aria-label="${esc(t('iam'))}"><button data-who="student" aria-pressed="${S.who === 'student'}">${esc(t('student'))}</button><button data-who="visitor" aria-pressed="${S.who === 'visitor'}">${esc(t('visitor'))}</button></div>`;
 if (!S.start) h += `<div class="stayrow"><span>${esc(t('stay'))}</span>${stayCtl()}</div>`;
 if (S.start && b && !S.routing) {
  const why = b.st.k === 'spots' ? t('why_spot', { m: ago(b.st.at) }) : b.st.k === 'plenty' ? t('why_plenty', { m: ago(b.st.at) }) : t('why_none');
  h += `<div class="best"><div class="k">${IC.spark}${esc(t('bestK', { t: hm(b.arr) }))}</div><h2>${esc(lotName(b.l))}</h2>
   <p>${esc([b.drive != null ? t('drive', { n: b.drive }) : '', t('walk', { n: b.walk }), (b.pr.q ? t('freeQ') : zl(b.pr.v)) + ' ' + t('forStay', { d: dur(S.stay) })].filter(Boolean).join(' · ').replace(/\.$/, ''))}. ${esc(why)}</p>
   <div class="acts"><button class="btn w" data-a="go" data-id="${b.l.id}">${IC.nav}${esc(t('go'))}</button><button class="btn g" data-lot="${b.l.id}">${esc(t('details'))}</button></div></div>`;
 }
 const al = incAlerts().concat(noticeAlerts().filter(a => a.c !== 'acc' || true)).slice(0, 5);
 if (al.length) h += `<div class="h">${esc(t('alerts'))}</div><div class="list">${alertsHtml(al)}</div>`;
 const fs = freeSpots();
 h += `<div class="h">${esc(t('spotsH'))}${S.live ? '<span class="chip c-ok">● live</span>' : ''}</div>`;
 h += fs.length ? `<div class="list">${fs.slice(0, 5).map(s => { const e = E.find(x => x.l.id === s.lot), aa = ago(s.at) + (e && e.drive || 0);
  return `<div class="card spot"><i></i><div><b>${esc(lotName(lotById(s.lot)))}</b><div class="sub">${esc(t('ago', { m: ago(s.at) }))} · ${esc(aa <= 10 ? t('likelyFree') : t('maybeTaken'))}</div></div><button class="btn sm pri" data-a="spot" data-at="${s.at}" data-lot="${s.lot}">${IC.nav}</button></div>`; }).join('')}</div>`
  : `<div class="empty">${esc(t('spotsNone'))}</div>`;
 h += `<div class="h">${esc(t('allH'))}</div>${listControls(FL.length)}`;
 h += FL.length ? `<div class="list" style="margin-top:10px">${FL.map(lotCard).join('')}</div>`
  : `<div class="empty" style="margin-top:10px">${esc(S.filt.has('cov') ? t('noCovered') : t('noMatch'))}<br><button class="btn sm" style="margin-top:10px" data-a="clearF">${esc(t('clearF'))}</button></div>`;
 if (!S.tipHidden && !standalone()) h += `<div class="card" style="margin-top:14px;display:flex;gap:10px;align-items:center"><img src="icons/icon-192.png" alt="" width="40" height="40" style="border-radius:10px"><div style="flex:1"><b>${esc(t('tipInstall'))}</b><div class="sub">${esc(t('tipInstallS'))}</div></div><button class="btn sm" data-a="install">${esc(t('installBtn'))}</button></div>`;
 $('#body').innerHTML = h;
}
function renderLot() {
 const l = lotById(S.sel), e = evalLot(l), g = GEO[l.id], st = e.st;
 const reps = S.reports.filter(r => r.lot === l.id && Date.now() - r.at < 2 * 36e5).sort((a, b) => b.at - a.at);
 const spot = st.spots && st.spots[0];
 const capTxt = l.cap == null ? t('capU') : l.est ? t('capE', { n: l.cap }) : t('capV', { n: l.cap });
 const al = incAlerts(l.id).concat(noticeAlerts(l.id));
 $('#body').innerHTML = `<button class="back" data-a="back">${IC.back}${esc(t('back'))}</button>
 <div class="sub">${esc(t('k_' + l.kind))} · ${esc(l.addr)}</div><h2 style="margin:2px 0 8px;font-size:24px;line-height:1.15">${esc(lotName(l))}</h2>
 <span class="chip c-${st.c}">${esc(st.txt)}</span>
 <div class="eta" style="margin-top:12px"><div class="tile"><small>${esc(t('driveCampus').split(' ')[0])}</small><b>${e.drive != null ? e.drive + ' min' : '—'}</b></div><div class="tile"><small>${IC.walk.replace('class="i"', 'class="i" style="width:14px;height:14px"')}</small><b>${e.walk} min</b></div><div class="tile"><small>${esc(t('forStay', { d: dur(S.stay) }))}</small><b>${esc(e.pr.v == null ? '?' : e.pr.q ? t('freeQ') : zl(e.pr.v))}</b></div></div>
 <div class="row2" style="margin-top:12px"><button class="btn pri" data-a="go" data-id="${l.id}">${IC.nav}${esc(spot ? t('navSpot') : t('navHere'))}</button>
 <div class="row2"><a class="btn sm" href="https://www.google.com/maps/dir/?api=1&destination=${(spot || { lat: lotTarget(l).lat }).lat},${(spot || lotTarget(l)).lon}&travelmode=driving" target="_blank" rel="noopener">${esc(t('gmaps'))}</a><a class="btn sm" href="https://waze.com/ul?ll=${(spot || lotTarget(l)).lat},${(spot || lotTarget(l)).lon}&navigate=yes" target="_blank" rel="noopener">${esc(t('waze'))}</a></div></div>
 ${al.length ? `<div class="h">${esc(t('alerts'))}</div><div class="list">${alertsHtml(al)}</div>` : ''}
 <div class="h">${esc(t('repH'))}</div>
 <div class="rep"><button data-rep="plenty" class="c-ok"><i></i>${esc(t('plenty'))}</button><button data-rep="few" class="c-mid"><i></i>${esc(t('few'))}</button><button data-rep="full" class="c-bad"><i></i>${esc(t('full'))}</button></div>
 <div class="row2" style="margin-top:8px"><button class="btn sm ok" data-rep="free">${esc(t('leaving'))}</button><button class="btn sm bad" data-rep="closed">${esc(t('blocked'))}</button></div>
 <div class="h">${esc(t('repsH'))}</div>
 ${reps.length ? `<div class="reps">${reps.slice(0, 8).map(r => `<div><span>${esc(t('r_' + r.t + (r.t === 'level' ? '_' + r.lvl : '')))}</span><span class="sub">${esc(t('ago', { m: ago(r.at) }))}</span></div>`).join('')}</div>` : `<div class="empty">${esc(t('repsNone'))}</div>`}
 <div class="h">${esc(t('details'))}</div>
 <dl class="kv"><dt>${esc(t('price'))}</dt><dd>${esc(tariffText(l))}</dd><dt>${esc(t('cap'))}</dt><dd>${esc(capTxt)}</dd><dt>${esc(t('hours'))}</dt><dd>${esc(t(l.hours))}</dd><dt>${esc(t('access'))}</dt><dd>${esc(t('acc_' + l.access))}</dd>
 ${(ev => ev ? `<dt>${esc(t('ev'))}</dt><dd class="src">${esc(t('evInfo', { n: ev.n, d: fmtD(ev.d), op: ev.op ? ' · ' + ev.op : '' }))} <a href="${esc(ev.src)}" target="_blank" rel="noopener">↗</a></dd>` : '')(evNear(l))}
 ${disCount(l) != null ? `<dt>${esc(t('accessible'))}</dt><dd>${esc(t('disInfo', { n: disCount(l) }))}</dd>` : ''}
 <dt>${esc(t('sources'))}</dt><dd class="src">${l.src.map(s => `<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join('<br>')}<br><span class="sub">${esc(t('checked', { d: window.CHECKED }))}</span></dd></dl>
 <p><a class="btn sm" style="width:100%" href="https://www.google.com/maps/search/?api=1&query=${g.c[0]},${g.c[1]}" target="_blank" rel="noopener">${esc(t('reviews'))}</a></p>`;
}

/* ---------------- navigation ---------------- */
let watchId = null, simRaf = 0;
function bestAlt(exclude) { return evalAll().find(e => e.l.id !== exclude && e.st.k !== 'full' && e.st.k !== 'closed'); }
async function startNav(l, spot) {
 const tgt = spot ? { lat: spot.lat, lon: spot.lon } : lotTarget(l);
 const from = S.gps || S.start;
 if (!from) { toast(t('noStart')); $('#from').focus(); return; }
 S.sel = null; S.nav = { l, spot, tgt, r: null, off: 0, msg: '', arrived: false, offCnt: 0 };
 sheet('peek'); render(); toast(t('rerouting'));
 try { S.nav.r = await route(from, tgt); } catch (e) { S.nav.r = S.routes[l.id]; }
 if (!S.nav || !S.nav.r) { toast(t('sendErr')); endNav(); return; }
 prepNav(); render(); drawRoute(S.nav.r.pts, GEO[l.id].walkPath); fitPts(S.nav.r.pts.concat([[DEST.lat, DEST.lon]]));
 if (navigator.geolocation && watchId == null) watchId = navigator.geolocation.watchPosition(onGps, () => {}, { enableHighAccuracy: true, maximumAge: 2000 });
}
function prepNav() { const r = S.nav.r, cum = [0]; for (let i = 1; i < r.pts.length; i++) cum.push(cum[i - 1] + dm(r.pts[i - 1], r.pts[i])); S.nav.cum = cum; S.nav.total = cum[cum.length - 1] || 1; S.nav.off = 0; }
function project(p) { const r = S.nav.r, c = S.nav.cum; let best = [1e9, 0]; for (let i = 0; i < r.pts.length; i += 1) { const d = dm(p, r.pts[i]); if (d < best[0]) best = [d, c[i]]; } return best; }
function onGps(pos) {
 const p = [pos.coords.latitude, pos.coords.longitude]; S.gps = { lat: p[0], lon: p[1] };
 if (!S.nav || S.nav.arrived || S.nav.sim) return;
 if (!gpsM) gpsM = L.marker(p, { interactive: false, zIndexOffset: 2000, icon: L.divIcon({ className: 'lp', iconSize: [0, 0], html: '<div class="me"></div>' }) }).addTo(map); else gpsM.setLatLng(p);
 const [d, off] = project(p); S.nav.off = off;
 if (d > 70) { if (++S.nav.offCnt >= 3) { S.nav.offCnt = 0; startNav(S.nav.l, S.nav.spot); return; } } else S.nav.offCnt = 0;
 if (dm(p, [S.nav.tgt.lat, S.nav.tgt.lon]) < 35 || off > S.nav.total - 25) arrive(); else updNav();
}
function simulate() {
 const N = S.nav; if (!N || !N.r) return; N.sim = true; let last = performance.now();
 if (!carM) carM = L.marker(N.r.pts[0], { interactive: false, zIndexOffset: 2000, icon: L.divIcon({ className: 'lp', iconSize: [0, 0], html: '<div class="me"></div>' }) }).addTo(map);
 const speed = Math.max(60, N.total / 25);
 const step = ts => { if (!S.nav || S.nav !== N || N.arrived) return; N.off = Math.min(N.total, N.off + speed * (ts - last) / 1000); last = ts;
  let i = N.cum.findIndex(c => c >= N.off); if (i < 1) i = 1; const f = (N.off - N.cum[i - 1]) / ((N.cum[i] - N.cum[i - 1]) || 1), a = N.r.pts[i - 1], b = N.r.pts[i];
  const p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; carM.setLatLng(p); if (!map.getBounds().pad(-.2).contains(p)) map.panTo(p);
  if (N.off >= N.total) { arrive(); return; } updNav(); simRaf = requestAnimationFrame(step); };
 simRaf = requestAnimationFrame(step); render();
}
function nextIns() { const N = S.nav, ins = N.r.ins || []; return ins.find(i => i.off > N.off + 8) || ins[ins.length - 1]; }
function arrowFor(man) {
 const m = (man || '').toLowerCase(); let a = 0;
 if (/u.?turn/.test(m)) return '<svg viewBox="0 0 24 24"><path d="M9 20V9a4 4 0 018 0v3M14 9l3 3 3-3"/></svg>';
 if (/arriv/.test(m)) return '<svg viewBox="0 0 24 24"><path d="M12 21s-6-5.5-6-10a6 6 0 0112 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2"/></svg>';
 if (/sharp.?left/.test(m)) a = -135; else if (/sharp.?right/.test(m)) a = 135; else if (/(slight|keep|bear).?left/.test(m)) a = -40; else if (/(slight|keep|bear).?right/.test(m)) a = 40; else if (/left/.test(m)) a = -90; else if (/right/.test(m)) a = 90;
 if (/roundabout|rotary/.test(m)) return '<svg viewBox="0 0 24 24"><circle cx="12" cy="10" r="4"/><path d="M12 22v-8M16 6l3-3"/></svg>';
 return `<svg viewBox="0 0 24 24" style="transform:rotate(${a}deg)"><path d="M12 21V5M6 11l6-6 6 6"/></svg>`;
}
function updNav() {
 const N = S.nav; if (!N || !N.r) return;
 const i = nextIns(), d = i ? Math.max(0, i.off - N.off) : 0;
 $('#navbar').hidden = N.arrived; $('#top').style.visibility = 'hidden';
 if (i) $('#navbar').innerHTML = `<div class="arw">${arrowFor(i.man)}</div><div><b>${esc(t('inM', { d: fmtD(d) }))}</b><span>${esc(i.txt)}</span></div>`;
 const rem = Math.max(0, N.total - N.off), remMin = Math.max(1, Math.ceil(rem / N.total * N.r.sec / 60));
 const a = $('[data-u=rem]'); if (a) { a.textContent = remMin + ' min'; $('[data-u=eta]').textContent = hm(new Date(Date.now() + remMin * 6e4)); }
}
function renderNav() {
 const N = S.nav, l = N.l, st = lotStatus(l.id, 0);
 if (N.arrived) {
  $('#navbar').hidden = true;
  $('#body').innerHTML = `<div class="card" style="background:color-mix(in srgb,var(--ok) 12%,var(--bg));border:0"><h2 style="margin:0 0 4px">${esc(t('arrivedH'))}</h2><p style="margin:0">${esc(lotName(l))}. ${esc(t('arrivedS', { n: walkMin(l) }))}</p></div>
  <div class="row2" style="margin-top:12px"><button class="btn ok" data-a="parked">${esc(t('parked'))}</button><button class="btn bad" data-a="itsFull">${esc(t('itsFull'))}</button></div>
  <button class="btn" style="width:100%;margin-top:8px" data-a="endNav">${esc(t('end'))}</button>`;
  return;
 }
 const rem = N.r ? Math.max(0, N.total - N.off) : 0, remMin = N.r ? Math.max(1, Math.ceil(rem / N.total * N.r.sec / 60)) : '…';
 $('#body').innerHTML = `<div class="sub">${esc(t('navTo', { n: '' }))}</div><h2 style="margin:2px 0 8px;font-size:22px;line-height:1.15">${esc(lotName(l))}</h2>
 <div class="eta"><div class="tile"><small>${esc(t('eta'))}</small><b data-u="eta">${N.r ? hm(new Date(Date.now() + remMin * 6e4)) : '…'}</b></div><div class="tile"><small>${esc(t('remain'))}</small><b data-u="rem">${remMin} min</b></div><div class="tile"><small>${esc(t('status'))}</small><span class="chip c-${st.c}" style="margin-top:4px">${esc(st.k === 'none' ? '—' : st.txt.split('·')[0])}</span></div></div>
 <p class="sub" style="margin:10px 0 0">${esc(N.spot ? t('targetSpot', { m: ago(N.spot.at) }) : t('targetEnt'))}</p>
 ${N.msg ? `<div class="alert" style="--c:var(--bad);margin-top:10px">${IC.warn}<div><b>${esc(N.msg)}</b>${N.alt ? `<button class="btn sm pri" style="margin-top:8px" data-a="switch" data-id="${N.alt}">${esc(N.alt === l.id ? t('goEnt') : t('switchTo', { n: lotName(lotById(N.alt)) }))}</button>` : ''}</div></div>` : ''}
 ${incAlerts(l.id).length ? `<div class="list" style="margin-top:10px">${alertsHtml(incAlerts(l.id))}</div>` : ''}
 <p class="sub">${esc(N.sim ? t('simNote') : t('followGps'))}</p>
 <div class="row2"><button class="btn" data-a="sim" ${N.sim ? 'disabled' : ''}>${esc(t('sim'))}</button><button class="btn" data-a="endNav">${esc(t('end'))}</button></div>
 <div class="row2" style="margin-top:8px"><a class="btn sm" href="https://www.google.com/maps/dir/?api=1&destination=${N.tgt.lat},${N.tgt.lon}&travelmode=driving" target="_blank" rel="noopener">${esc(t('gmaps'))}</a><a class="btn sm" href="https://waze.com/ul?ll=${N.tgt.lat},${N.tgt.lon}&navigate=yes" target="_blank" rel="noopener">${esc(t('waze'))}</a></div>`;
 updNav();
}
function navWatch(m) {
 const N = S.nav; if (!N || N.arrived || !m) return;
 if (m.lot === N.l.id && ((m.t === 'level' && m.lvl === 'full') || m.t === 'closed')) { const a = bestAlt(N.l.id); N.msg = t('nowFull', { n: lotName(N.l) }); N.alt = a && a.l.id; render(); }
 if (N.spot && m.t === 'taken' && m.lat != null && dm([m.lat, m.lon], [N.spot.lat, N.spot.lon]) < 12) { const a = bestAlt(); N.msg = t('spotTaken'); N.alt = a && a.l.id; render(); }
}
function arrive() { const N = S.nav; if (!N || N.arrived) return; N.arrived = true; cancelAnimationFrame(simRaf); render(); drawRoute(null, GEO[N.l.id].walkPath); sheet('half'); fitPts([GEO[N.l.id].c, [DEST.lat, DEST.lon]], 18); }
function endNav() {
 cancelAnimationFrame(simRaf); if (watchId != null) { navigator.geolocation.clearWatch(watchId); watchId = null; }
 [carM, gpsM].forEach(m => m && map.removeLayer(m)); carM = gpsM = null;
 S.nav = null; $('#navbar').hidden = true; $('#top').style.visibility = ''; clearRoute(); sheet('half'); render(); drawMarkers();
}

/* ---------------- reports from the UI ---------------- */
function lotHasPoint(l, p) { return dm(p, GEO[l.id].c) < 200; }
async function doReport(kind) {
 const l = lotById(S.sel); if (!l) return;
 if (kind === 'free') {
  const here = S.gps && lotHasPoint(l, [S.gps.lat, S.gps.lon]);
  if (here) { await publish({ t: 'free', lot: l.id, lat: +S.gps.lat.toFixed(6), lon: +S.gps.lon.toFixed(6) }); return; }
  S.pin = { lot: l.id }; sheet('peek'); toast(t('farLot')); map.setView(GEO[l.id].c, 18); return;
 }
 if (kind === 'closed') return publish({ t: 'closed', lot: l.id });
 return publish({ t: 'level', lot: l.id, lvl: kind });
}
async function placePin(ll) { const p = S.pin; S.pin = null; await publish({ t: 'free', lot: p.lot, lat: +ll.lat.toFixed(6), lon: +ll.lng.toFixed(6) }); sheet('half'); }

/* ---------------- start address ---------------- */
let sTimer = 0, sugg = [];
function showSugg(list) { sugg = list; const el = $('#sugg'); $('#toChip').hidden = !!list.length; if (!list.length) { el.hidden = true; return; }
 el.innerHTML = list.map((s, i) => `<button type="button" data-s="${i}" role="option">${IC.car.replace('M5 16', 'M5 16')}<span><b>${esc(s.label)}</b><small>${esc(s.sub || '')}</small></span></button>`).join(''); el.hidden = false; }
async function search(q) { try { const r = await geocode(q); showSugg(r.length ? r : []); if (!r.length) toast(t('noRes')); } catch (e) { toast(t('addrErr')); } }
function setStart(s) { S.start = s; persist(); $('#from').value = s.label; showSugg([]); $('#from').blur(); drawMarkers(); computeRoutes(); }
function useGps() {
 if (!navigator.geolocation) { toast(t('gpsErr')); return; }
 toast(t('locating'));
 navigator.geolocation.getCurrentPosition(async p => { const lat = p.coords.latitude, lon = p.coords.longitude; S.gps = { lat, lon }; setStart({ lat, lon, label: await reverse(lat, lon) }); },
  () => toast(t('gpsErr')), { enableHighAccuracy: true, timeout: 12000 });
}

/* ---------------- settings / install ---------------- */
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
async function doInstall() {
 if (standalone()) { toast(t('installed')); return; }
 if (installEvt) { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; return; }
 openSettings(); }
function openSettings() {
 const n = S.reports.filter(r => Date.now() - r.at < 3 * 36e5).length;
 $('#modal').innerHTML = `<h2>${esc(t('settings'))}</h2>
 <div class="field"><label>${esc(t('lang'))}</label><div class="seg"><button data-lang="en" aria-pressed="${S.lang === 'en'}">English</button><button data-lang="pl" aria-pressed="${S.lang === 'pl'}">Polski</button></div></div>
 <div class="field"><label>${esc(t('install'))}</label><div class="sub">${esc(standalone() ? t('installed') : t('installS'))}</div>${standalone() ? '' : installEvt ? `<button class="btn pri" data-a="installNow">${esc(t('installBtn'))}</button>` : `<div class="sub"><b>${esc(t('iosInstall'))}</b></div>`}</div>
 <div class="field"><label for="ttk">${esc(t('key'))}</label><input id="ttk" type="text" autocomplete="off" spellcheck="false" value="${esc(S.key)}" placeholder="${CFG.tomtomKey ? '••••••• (config.js)' : ''}"><div class="sub">${esc(t('keyHint'))} ${KEY() ? '✓ ' + esc(t('liveTT')) : esc(t('noTraffic'))}</div><button class="btn" data-a="saveKey">${esc(t('save'))}</button></div>
 <div class="field"><label>${esc(t('liveCh'))}</label><div class="sub">${esc(S.live ? t('connected', { n }) : t('offline'))}</div></div>
 <div class="field"><label>${esc(t('about'))}</label><div class="sub">${esc(t('aboutS'))}</div><div class="sub">${esc(t('dataS', { d: window.CHECKED }))}</div><div class="sub">${esc(t('team'))}</div></div>
 <button class="btn pri" style="width:100%;margin-top:18px" data-a="close">${esc(t('close'))}</button>`;
 $('#ov').hidden = false;
}
function setLang(l) { S.lang = l; persist(); document.documentElement.lang = l; staticText(); if (destM) destM.setIcon(L.divIcon({ className: 'lp', iconSize: [0, 0], html: `<div class="dst"><div>${esc(DEST[S.lang])}</div></div>` })); if (S.start) computeRoutes(); render(); drawMarkers(); }
function staticText() { $('#from').placeholder = t('from'); $('#toTxt').textContent = DEST[S.lang]; $('#gps').setAttribute('aria-label', t('gps')); $('#menuBtn').setAttribute('aria-label', t('settings'));
 $('#sideTxt').textContent = S.lang === 'pl' ? 'ParkAI to aplikacja mobilna. Zeskanuj kod, aby otworzyć ją na telefonie i dodać do ekranu głównego.' : 'ParkAI is a mobile app. Scan the code to open it on your phone, then add it to your home screen.'; }

/* ---------------- sheet + toast ---------------- */
function sheet(s) { const h = { peek: '30%', half: '56%', full: 'calc(100% - 70px)' }[s]; $('#sheet').style.setProperty('--h', h); S.sh = s; }
function bindSheet() {
 const g = $('#grab'); let y0 = null, h0 = 0;
 g.addEventListener('pointerdown', e => { y0 = e.clientY; h0 = sheetH(); g.setPointerCapture(e.pointerId); $('#sheet').style.transition = 'none'; });
 g.addEventListener('pointermove', e => { if (y0 == null) return; const H = $('#app').clientHeight; $('#sheet').style.setProperty('--h', Math.max(120, Math.min(H - 60, h0 + y0 - e.clientY)) + 'px'); });
 g.addEventListener('pointerup', e => { if (y0 == null) return; $('#sheet').style.transition = ''; const dy = y0 - e.clientY; y0 = null; const ord = ['peek', 'half', 'full'], i = ord.indexOf(S.sh || 'half');
  if (Math.abs(dy) < 6) sheet(ord[(i + 1) % 3]); else { const f = sheetH() / $('#app').clientHeight; sheet(f < .4 ? 'peek' : f < .75 ? 'half' : 'full'); } });
}
function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3600); }
function openLot(id) { if (S.nav) return; S.sel = id; sheet('half'); render(); drawMarkers(); drawSel(); $('#body').scrollTop = 0;
 const pts = [GEO[id].c, [DEST.lat, DEST.lon]]; if (S.routes[id]) pts.push(...S.routes[id].pts.filter((_, k) => k % 5 === 0)); setTimeout(() => fitPts(pts, 17.5), 300); }

/* ---------------- events ---------------- */
function bind() {
 $('#from').addEventListener('input', e => { clearTimeout(sTimer); const q = e.target.value.trim(); if (q.length < 3) { showSugg([]); return; } sTimer = setTimeout(() => search(q), 320); });
 $('#fromForm').addEventListener('submit', async e => { e.preventDefault(); const q = $('#from').value.trim(); if (!q) return; if (sugg.length) setStart(sugg[0]); else { const r = await geocode(q).catch(() => []); if (r[0]) setStart(r[0]); else toast(t('noRes')); } });
 $('#sugg').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) setStart(sugg[+b.dataset.s]); });
 $('#gps').onclick = useGps; $('#menuBtn').onclick = openSettings;
 $('#ov').addEventListener('click', async e => {
  const a = e.target.closest('[data-a]'), lg = e.target.closest('[data-lang]');
  if (e.target.id === 'ov' || (a && a.dataset.a === 'close')) { $('#ov').hidden = true; return; }
  if (lg) { setLang(lg.dataset.lang); openSettings(); return; }
  if (a && a.dataset.a === 'saveKey') { S.key = $('#ttk').value.trim(); S.ttBad = false; persist(); if (S.start) computeRoutes(); if (S.key) toast(t('keyOk')); openSettings(); }
  if (a && a.dataset.a === 'installNow') { $('#ov').hidden = true; doInstall(); }
 });
 const body = $('#body');
 body.addEventListener('click', async e => {
  const q = s => e.target.closest(s); let x;
  if (x = q('[data-rep]')) { doReport(x.dataset.rep); return; }
  if (x = q('[data-fav]')) { const id = x.dataset.fav; S.favs.has(id) ? S.favs.delete(id) : S.favs.add(id); persist(); render(); drawMarkers(); return; }
  if (x = q('[data-sort]')) { S.sort = x.dataset.sort; persist(); render(); return; }
  if (x = q('[data-filt]')) { const f = x.dataset.filt; S.filt.has(f) ? S.filt.delete(f) : S.filt.add(f); persist(); render(); drawMarkers(); return; }
  if (x = q('[data-who]')) { S.who = x.dataset.who; persist(); render(); drawMarkers(); return; }
  if (x = q('[data-a]')) {
   const a = x.dataset.a;
   if (a === 'gps') useGps();
   else if (a === 'go') { const l = lotById(x.dataset.id), sp = lotStatus(l.id, 0).spots; startNav(l, sp && sp[0]); }
   else if (a === 'spot') { const s = S.reports.find(r => r.t === 'free' && r.at === +x.dataset.at && r.lot === x.dataset.lot); if (s) startNav(lotById(s.lot), s); }
   else if (a === 'back') { S.sel = null; render(); drawMarkers(); clearRoute(); fitTrip(); }
   else if (a === 'endNav') endNav();
   else if (a === 'sim') simulate();
   else if (a === 'switch') { const l = lotById(x.dataset.id), sp = lotStatus(l.id, 0).spots; startNav(l, sp && sp[0]); }
   else if (a === 'parked') { const N = S.nav, p = S.gps && dm([S.gps.lat, S.gps.lon], GEO[N.l.id].c) < 250 ? [S.gps.lat, S.gps.lon] : N.spot ? [N.spot.lat, N.spot.lon] : null;
    S.session = { lot: N.l.id, t: Date.now(), lat: p && p[0], lon: p && p[1] }; persist(); if (p) { S.lastSend = 0; publish({ t: 'taken', lot: N.l.id, lat: +p[0].toFixed(6), lon: +p[1].toFixed(6) }); } endNav(); toast(t('parkedOk')); }
   else if (a === 'itsFull') { const N = S.nav; S.lastSend = 0; await publish({ t: 'level', lot: N.l.id, lvl: 'full' }); const alt = bestAlt(N.l.id); endNav(); if (alt) openLot(alt.l.id); }
   else if (a === 'leaveShare') { const s = S.session; if (s && s.lat != null) { S.lastSend = 0; await publish({ t: 'free', lot: s.lot, lat: s.lat, lon: s.lon }); toast(t('shared')); } else if (s) { S.sel = s.lot; S.session = null; persist(); render(); doReport('free'); return; } S.session = null; persist(); render(); }
   else if (a === 'endSess') { S.session = null; persist(); render(); }
   else if (a === 'install') doInstall();
   else if (a === 'clearF') { S.filt.clear(); persist(); render(); drawMarkers(); }
   return;
  }
  if (x = q('[data-lot]')) openLot(x.dataset.lot);
 });
 body.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card.lot[data-lot]')) { e.preventDefault(); openLot(e.target.dataset.lot); } });
 body.addEventListener('change', e => { if (e.target.id === 'stH' || e.target.id === 'stM') { const h = Math.max(0, Math.min(120, parseInt($('#stH').value) || 0)), m = Math.max(0, Math.min(59, parseInt($('#stM').value) || 0)); S.stay = Math.max(5, h * 60 + m); persist(); render(); drawMarkers(); } });
 document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#ov').hidden) $('#ov').hidden = true; else if (S.sel) { S.sel = null; render(); clearRoute(); } } });
 document.addEventListener('visibilitychange', () => { if (!document.hidden && S.start && !S.nav && Date.now() - (S.routedAt || 0) > 180000) computeRoutes(); });
 bindSheet();
}

/* ---------------- boot ---------------- */
function boot() {
 document.documentElement.lang = S.lang; staticText();
 if (window.qrcode && matchMedia('(min-width:900px)').matches) { try { const q = qrcode(0, 'M'); q.addData(location.href.split('#')[0]); q.make(); $('#qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0 }); } catch (e) {} }
 initMap(); bind(); sheet('half');
 if (S.start) $('#from').value = S.start.label;
 render(); drawMarkers();
 setTimeout(() => $('#boot').remove(), 300);
 loadReports(); loadOsmWorks();
 if (S.start) computeRoutes(); else setTimeout(() => { map.setView([DEST.lat, DEST.lon + .002], 16, { animate: false }); map.panBy([0, (sheetH() - 110) / 2], { animate: false }); }, 350);
 setInterval(() => { if (!S.nav) { render(); drawMarkers(); } }, 30000);
 setInterval(() => { if (S.start && !S.nav && !document.hidden) computeRoutes(); }, 180000);
 if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
boot();
})();
