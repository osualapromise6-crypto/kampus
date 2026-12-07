// Generates a deterministic, realistic property dataset around each campus.
import { writeFileSync } from 'fs';

const UNIS = [
  { id: 'oau', lat: 7.5181, lng: 4.5284, areas: ['Damico', 'Mayfair', 'Lagere', 'Ibadan Road', 'Road 1', 'Parakin', 'Eleyele', 'Asherifa'] },
  { id: 'unilag', lat: 6.5158, lng: 3.3898, areas: ['Akoka', 'Bariga', 'Yaba', 'Onike', 'Iwaya', 'Abule Oja', 'Fola Agoro'] },
  { id: 'ui', lat: 7.4433, lng: 3.8969, areas: ['Agbowo', 'Bodija', 'Sango', 'Ojoo', 'Orogun', 'Barika'] },
  { id: 'unn', lat: 6.8664, lng: 7.4056, areas: ['Hilltop', 'Odim Gate', 'Behind Zik', 'Onuiyi', 'Ekwegbe Road'] },
  { id: 'abu', lat: 11.1497, lng: 7.6494, areas: ['Samaru', 'Sabon Gari', 'Bomo Road', 'Palladan', 'Kwangila'] },
  { id: 'futa', lat: 7.3009, lng: 5.1355, areas: ['South Gate', 'North Gate', 'Ilesha Road', 'Obakekere', 'Apatapiti'] },
  { id: 'covenant', lat: 6.6718, lng: 3.1583, areas: ['Canaanland Gate', 'Sango Ota', 'Iyana Iyesi', 'Ijoko Road'] },
  { id: 'uniben', lat: 6.3986, lng: 5.6145, areas: ['Ekosodin', 'BDPA', 'Osasogie', 'Ugbowo', 'Isihor'] },
];

const TYPES = [
  { id: 'single', label: 'Single room', w: 0.24, base: 180000, beds: 1 },
  { id: 'self-contained', label: 'Self-contained', w: 0.34, base: 420000, beds: 1 },
  { id: 'shared', label: 'Shared apartment', w: 0.16, base: 320000, beds: 2 },
  { id: 'hostel', label: 'Hostel', w: 0.14, base: 150000, beds: 1 },
  { id: 'apartment', label: 'Apartment', w: 0.12, base: 850000, beds: 2 },
];

const NAME_A = ['Campus View', 'University Gardens', 'Student Haven', 'Scholars', 'Grace', 'Peniel', 'Harmony', 'Crystal', 'Zion', 'Emerald', 'Pearl', 'Royal', 'Unity', 'Sunrise', 'Golden Gate', 'Silverbird', 'Alpha', 'Serene', 'Blue Roof', 'Kings Court', 'Divine', 'Anchor', 'Cedar', 'Olive', 'Summit', 'Trinity', 'Legacy', 'Noble', 'Bright', 'Vantage'];
const NAME_B = ['Lodge', 'Court', 'Residence', 'Apartments', 'Hostel', 'Villa', 'Place', 'Suites', 'Homes', 'Terrace'];

const AMENITIES = ['Wi-Fi', 'Prepaid meter', 'Borehole water', 'Tiled floor', 'POP ceiling', 'Wardrobe', 'Kitchen cabinet', 'En-suite bathroom', 'Balcony', 'Parking space', 'Solar backup', 'Generator', 'Water heater', 'Air conditioning', 'Ceiling fan', 'Reading table', 'Burglary proof', 'Waste disposal'];

const LANDLORDS = [
  { id: 'ld1', name: 'Adebayo Ogunlesi', type: 'Landlord', joined: '2023-04-12', rating: 4.6, responseMins: 40, verified: true },
  { id: 'ld2', name: 'Chinelo Okafor', type: 'Agent', agency: 'Bright Homes Realty', joined: '2022-09-03', rating: 4.8, responseMins: 18, verified: true },
  { id: 'ld3', name: 'Musa Ibrahim', type: 'Landlord', joined: '2024-01-22', rating: 4.2, responseMins: 95, verified: true },
  { id: 'ld4', name: 'Funke Adeyemi', type: 'Agent', agency: 'Campus Keys', joined: '2023-11-08', rating: 4.7, responseMins: 25, verified: true },
  { id: 'ld5', name: 'Emeka Nwosu', type: 'Landlord', joined: '2025-02-14', rating: 3.9, responseMins: 180, verified: false },
  { id: 'ld6', name: 'Aisha Bello', type: 'Agent', agency: 'Serene Space', joined: '2024-06-30', rating: 4.5, responseMins: 33, verified: true },
];

const REVIEW_TEXT = [
  ['Stayed here for two sessions. Water never stopped, and the gate is locked by 11pm which honestly helped my grades.', 5],
  ['Good place overall. Light is decent but during rainy season the compound floods a bit near the gate.', 4],
  ['Landlord is responsive. Fixed my leaking tap the same day I reported it. Rent is fair for the area.', 5],
  ['Room is smaller than the photos suggest. Still clean and secure though. Manage it if your budget is tight.', 3],
  ['Very close to campus, I walk to class in 10 minutes. Noise from the road can be much on weekends.', 4],
  ['Borehole water is constant, that alone is worth it. Neighbours are mostly final year students so it is quiet.', 5],
  ['Prepaid meter means you control your spending. No hidden charges from the caretaker which is rare here.', 5],
  ['Security is serious, they log every visitor. Took time to get used to but I feel safe as a female student.', 4],
  ['Agency fee was a bit steep on top of rent. Property itself is solid and well maintained.', 3],
  ['Best decision I made this session. Kitchen is shared but everyone keeps it clean.', 4],
];

const REPORT_REASONS = ['Fake listing', 'Fake photos', 'Wrong location', 'Suspicious landlord', 'Incorrect price'];

// deterministic PRNG — mulberry32 has far better distribution than a plain LCG
let seed = 20260902;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const pickN = (arr, n) => {
  const c = [...arr];
  const out = [];
  while (out.length < n && c.length) out.push(c.splice(Math.floor(rnd() * c.length), 1)[0]);
  return out;
};
const range = (a, b) => a + rnd() * (b - a);
const int = (a, b) => Math.floor(range(a, b + 1));
const round = (n, to) => Math.round(n / to) * to;

const weighted = () => {
  const r = rnd();
  let acc = 0;
  for (const t of TYPES) {
    acc += t.w;
    if (r <= acc) return t;
  }
  return TYPES[1];
};

// Build a shuffled type plan per campus so every school gets a sane spread:
// self-contained and single rooms always present, the rest weighted.
const typePlan = (count) => {
  const plan = [];
  const byId = Object.fromEntries(TYPES.map((t) => [t.id, t]));
  const guaranteed = ['self-contained', 'self-contained', 'single', 'shared', 'hostel'];
  for (const g of guaranteed) if (plan.length < count) plan.push(byId[g]);
  while (plan.length < count) plan.push(weighted());
  // Fisher-Yates so the guaranteed ones are not always first
  for (let i = plan.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [plan[i], plan[j]] = [plan[j], plan[i]];
  }
  return plan;
};

const props = [];
let n = 0;

for (const uni of UNIS) {
  const count = uni.id === 'oau' || uni.id === 'unilag' ? 14 : uni.id === 'ui' ? 12 : 9;
  const plan = typePlan(count);
  for (let i = 0; i < count; i++) {
    n++;
    const type = plan[i];
    // scatter within ~4.5km, biased toward campus
    const bearing = rnd() * Math.PI * 2;
    const dist = Math.pow(rnd(), 0.62) * 0.040; // deg
    const lat = uni.lat + Math.cos(bearing) * dist;
    const lng = uni.lng + (Math.sin(bearing) * dist) / Math.cos((uni.lat * Math.PI) / 180);

    const cityMult = uni.id === 'unilag' ? 2.15 : uni.id === 'covenant' ? 1.75 : uni.id === 'ui' ? 1.25 : uni.id === 'uniben' ? 1.05 : 1;
    const furnished = rnd() < 0.42;
    const bedrooms = type.id === 'apartment' ? int(1, 3) : type.id === 'shared' ? int(2, 4) : 1;
    let price = type.base * cityMult * range(0.78, 1.35);
    if (furnished) price *= 1.18;
    if (bedrooms > 1) price *= 1 + (bedrooms - 1) * 0.35;
    price = round(price, 5000);

    const electricity = rnd() < 0.86;
    const water = rnd() < 0.8;
    const verified = rnd() < 0.66;
    const status = rnd() < 0.1 ? 'pending' : 'active';
    const available = rnd() < 0.87;
    const amenityCount = int(5, 10);
    const amenities = pickN(AMENITIES, amenityCount);

    const revCount = int(0, 9);
    const reviews = [];
    for (let r = 0; r < revCount; r++) {
      const [text, stars] = pick(REVIEW_TEXT);
      reviews.push({
        id: `r${n}-${r}`,
        author: pick(['Tunde A.', 'Blessing E.', 'Kemi O.', 'Ifeanyi C.', 'Zainab M.', 'David O.', 'Ngozi U.', 'Samuel A.', 'Hauwa I.', 'Chidera N.']),
        stayed: pick(['2024/2025 session', '2023/2024 session', '2025/2026 session']),
        date: `202${int(4, 6)}-${String(int(1, 12)).padStart(2, '0')}-${String(int(1, 28)).padStart(2, '0')}`,
        text,
        ratings: {
          location: Math.min(5, Math.max(1, stars + int(-1, 1))),
          security: Math.min(5, Math.max(1, stars + int(-1, 1))),
          water: water ? Math.min(5, stars) : Math.max(1, stars - 2),
          electricity: electricity ? Math.min(5, stars) : Math.max(1, stars - 2),
          landlord: Math.min(5, Math.max(1, stars + int(-1, 1))),
          cleanliness: Math.min(5, Math.max(1, stars + int(-1, 1))),
        },
        overall: stars,
      });
    }
    const rating = reviews.length
      ? +(reviews.reduce((s, r) => s + r.overall, 0) / reviews.length).toFixed(1)
      : null;

    const reports = rnd() < 0.09
      ? [{
          id: `rep${n}`,
          reason: pick(REPORT_REASONS),
          note: 'Student says the photos do not match what they saw during inspection.',
          by: 'Student #' + int(1000, 9999),
          date: `2026-0${int(6, 8)}-${String(int(1, 28)).padStart(2, '0')}`,
          status: 'open',
        }]
      : [];

    const year = 2026;
    const month = int(9, 12);
    const availableFrom = available
      ? `${year}-${String(int(9, 10)).padStart(2, '0')}-${String(int(1, 28)).padStart(2, '0')}`
      : `${year}-${String(month).padStart(2, '0')}-${String(int(1, 28)).padStart(2, '0')}`;

    props.push({
      id: `p${String(n).padStart(3, '0')}`,
      title: `${pick(NAME_A)} ${pick(NAME_B)}`,
      uniId: uni.id,
      area: pick(uni.areas),
      lat: +lat.toFixed(5),
      lng: +lng.toFixed(5),
      type: type.id,
      typeLabel: type.label,
      price,
      costs: {
        agency: round(price * (rnd() < 0.5 ? 0.1 : 0.05), 1000),
        caution: round(price * range(0.05, 0.12), 1000),
        service: round(range(10000, 55000) * cityMult, 1000),
        legal: rnd() < 0.55 ? round(price * 0.05, 1000) : 0,
      },
      bedrooms,
      bathrooms: type.id === 'apartment' ? Math.max(1, bedrooms - 1) : 1,
      furnished,
      electricity,
      electricityNote: electricity
        ? pick(['Prepaid meter, band B', 'Prepaid meter + solar backup', 'Shared meter, ~18h daily', 'Prepaid meter, generator 7-11pm'])
        : 'No stable supply — bring an inverter or generator',
      water,
      waterNote: water
        ? pick(['Borehole, 24/7 running water', 'Borehole + overhead tank', 'Well + treated tank supply'])
        : 'Water fetched from a shared tap nearby',
      security: pick(['24/7 gateman', 'Gated compound, locked 11pm', 'Gateman + CCTV at entrance', 'Fenced with burglary proof', 'Estate security patrol']),
      securityLevel: pick(['high', 'high', 'medium', 'medium', 'low']),
      amenities,
      images: [`/img/p${((n - 1) % 6) + 1}.jpg`, `/img/p${(n % 6) + 1}.jpg`, `/img/p${((n + 1) % 6) + 1}.jpg`, `/img/p${((n + 2) % 6) + 1}.jpg`],
      description: `${type.label} located in ${pick(uni.areas)}, a short ${rnd() < 0.5 ? 'walk' : 'ride'} from campus. ${furnished ? 'Comes fully furnished with bed, wardrobe and reading table, so you can move in with just your box.' : 'Let unfurnished, giving you room to set it up your own way.'} ${electricity ? 'Power is on a prepaid meter so you only pay for what you use.' : 'Power supply is unreliable in this compound — plan for backup.'} ${water ? 'Water runs from a borehole on the property.' : 'Water is fetched from a shared tap a short distance away.'} The compound is ${pick(['quiet and mostly occupied by final year students', 'lively, with a mix of undergraduates', 'well kept, with the caretaker living on site', 'secure, with visitors logged at the gate'])}.`,
      landlord: pick(LANDLORDS),
      verified,
      status,
      available,
      availableFrom,
      rating,
      reviews,
      reports,
      views: int(40, 2400),
      saves: int(0, 180),
      enquiries: int(0, 34),
      listedAt: `2026-0${int(4, 8)}-${String(int(1, 28)).padStart(2, '0')}`,
    });
  }
}

// ---- Guaranteed inventory ----------------------------------------------
// The homepage advertises specific example searches. A demo that returns
// "0 results" for its own suggestion looks broken, so make sure each one
// has real stock behind it.
const GUARANTEED = [
  { uniId: 'ui', type: 'apartment', bedrooms: 2, price: 780000, furnished: true, area: 'Bodija' },
  { uniId: 'ui', type: 'apartment', bedrooms: 2, price: 950000, furnished: false, area: 'Agbowo' },
  { uniId: 'ui', type: 'apartment', bedrooms: 3, price: 1150000, furnished: true, area: 'Bodija' },
  { uniId: 'unilag', type: 'single', bedrooms: 1, price: 520000, furnished: true, area: 'Akoka' },
  { uniId: 'unilag', type: 'single', bedrooms: 1, price: 640000, furnished: true, area: 'Abule Oja' },
  { uniId: 'unilag', type: 'self-contained', bedrooms: 1, price: 690000, furnished: true, area: 'Onike' },
  { uniId: 'oau', type: 'self-contained', bedrooms: 1, price: 420000, furnished: true, area: 'Mayfair' },
  { uniId: 'abu', type: 'hostel', bedrooms: 1, price: 165000, furnished: false, area: 'Samaru' },
];

for (const g of GUARANTEED) {
  n++;
  const uni = UNIS.find((u) => u.id === g.uniId);
  const bearing = rnd() * Math.PI * 2;
  const dist = 0.006 + rnd() * 0.010; // keep these genuinely close to campus
  const lat = uni.lat + Math.cos(bearing) * dist;
  const lng = uni.lng + (Math.sin(bearing) * dist) / Math.cos((uni.lat * Math.PI) / 180);
  const typeLabel = TYPES.find((t) => t.id === g.type).label;
  const revCount = int(2, 7);
  const reviews = [];
  for (let r = 0; r < revCount; r++) {
    const [text, stars] = pick(REVIEW_TEXT);
    reviews.push({
      id: `g${n}-${r}`,
      author: pick(['Tunde A.', 'Blessing E.', 'Kemi O.', 'Ifeanyi C.', 'Zainab M.', 'David O.']),
      stayed: pick(['2024/2025 session', '2025/2026 session']),
      date: `2025-${String(int(1, 12)).padStart(2, '0')}-${String(int(1, 28)).padStart(2, '0')}`,
      text,
      ratings: { location: stars, security: stars, water: stars, electricity: stars, landlord: stars, cleanliness: stars },
      overall: stars,
    });
  }
  props.push({
    id: `p${String(n).padStart(3, '0')}`,
    title: `${pick(NAME_A)} ${pick(NAME_B)}`,
    uniId: g.uniId,
    area: g.area,
    lat: +lat.toFixed(5),
    lng: +lng.toFixed(5),
    type: g.type,
    typeLabel,
    price: g.price,
    costs: {
      agency: round(g.price * 0.1, 1000),
      caution: round(g.price * 0.08, 1000),
      service: round(35000, 1000),
      legal: round(g.price * 0.05, 1000),
    },
    bedrooms: g.bedrooms,
    bathrooms: Math.max(1, g.bedrooms - 1),
    furnished: g.furnished,
    electricity: true,
    electricityNote: 'Prepaid meter, band B',
    water: true,
    waterNote: 'Borehole, 24/7 running water',
    security: '24/7 gateman',
    securityLevel: 'high',
    amenities: pickN(AMENITIES, int(6, 10)),
    images: [`/img/p${((n - 1) % 6) + 1}.jpg`, `/img/p${(n % 6) + 1}.jpg`, `/img/p${((n + 1) % 6) + 1}.jpg`, `/img/p${((n + 2) % 6) + 1}.jpg`],
    description: `${typeLabel} in ${g.area}, minutes from campus. ${g.furnished ? 'Fully furnished — move in with just your box.' : 'Let unfurnished so you can set it up your own way.'} Prepaid meter and a borehole on the property, with a gateman on duty around the clock.`,
    landlord: pick(LANDLORDS.filter((l) => l.verified)),
    verified: true,
    status: 'active',
    available: true,
    availableFrom: `2026-09-${String(int(1, 20)).padStart(2, '0')}`,
    rating: +(reviews.reduce((s, r) => s + r.overall, 0) / reviews.length).toFixed(1),
    reviews,
    reports: [],
    views: int(180, 1900),
    saves: int(10, 140),
    enquiries: int(2, 26),
    listedAt: `2026-0${int(5, 8)}-${String(int(1, 28)).padStart(2, '0')}`,
  });
}

const out = `// AUTO-GENERATED by scripts/gen-properties.mjs — do not edit by hand.
export const PROPERTIES = ${JSON.stringify(props, null, 2)};

export const propById = (id) => PROPERTIES.find((p) => p.id === id);
`;

writeFileSync(new URL('../src/data/properties.js', import.meta.url), out);
console.log('wrote', props.length, 'properties');
