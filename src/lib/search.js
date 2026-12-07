import { routeKm } from './geo';
import { uniById, UNIVERSITIES } from '../data/universities';
import { PROPERTIES } from '../data/properties';
import { totalCost } from './format';

export const DEFAULT_FILTERS = {
  uniId: 'oau',
  q: '',
  min: 0,
  max: 2000000,
  types: [],
  bedrooms: 0,
  furnished: 'any', // any | yes | no
  maxDistance: 10,
  availableFrom: '',
  electricity: false,
  water: false,
  verifiedOnly: false,
  sort: 'match',
};

export function decorate(p) {
  const uni = uniById(p.uniId);
  const km = routeKm(p, uni);
  return { ...p, km, uni, cost: totalCost(p) };
}

export function applyFilters(properties, f) {
  const list = properties
    .filter((p) => p.status === 'active')
    .map(decorate)
    .filter((p) => {
      if (f.uniId && p.uniId !== f.uniId) return false;
      if (p.price < f.min || p.price > f.max) return false;
      if (f.types.length && !f.types.includes(p.type)) return false;
      if (f.bedrooms && p.bedrooms < f.bedrooms) return false;
      if (f.furnished === 'yes' && !p.furnished) return false;
      if (f.furnished === 'no' && p.furnished) return false;
      if (p.km > f.maxDistance) return false;
      if (f.electricity && !p.electricity) return false;
      if (f.water && !p.water) return false;
      if (f.verifiedOnly && !p.verified) return false;
      if (f.availableFrom && p.availableFrom > f.availableFrom) {
        // listing becomes free later than the student needs it
        return false;
      }
      if (f.q) {
        const hay = `${p.title} ${p.area} ${p.typeLabel} ${p.amenities.join(' ')}`.toLowerCase();
        if (!hay.includes(f.q.toLowerCase())) return false;
      }
      return true;
    });

  return sortList(list, f);
}

export function sortList(list, f) {
  const sorted = [...list];
  switch (f.sort) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'distance':
      sorted.sort((a, b) => a.km - b.km);
      break;
    case 'rating':
      sorted.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
      break;
    case 'total':
      sorted.sort((a, b) => a.cost.total - b.cost.total);
      break;
    default:
      sorted.sort((a, b) => matchScore(b, f) - matchScore(a, f));
  }
  return sorted;
}

// Smart matching: how well does this listing fit what the student asked for?
export function matchScore(p, f) {
  let s = 0;

  // budget fit — reward using the budget well, punish being at the ceiling
  const span = Math.max(1, f.max - f.min);
  const pos = (p.price - f.min) / span;
  s += (1 - Math.min(1, Math.max(0, pos))) * 28;

  // total cost discipline: extras that balloon past rent hurt
  const overhead = (p.cost.total - p.price) / Math.max(1, p.price);
  s += Math.max(0, 12 - overhead * 40);

  // distance — closer is better, sharply
  s += Math.max(0, 24 - p.km * (24 / Math.max(0.1, f.maxDistance)));

  // essentials
  if (p.electricity) s += 9;
  if (p.water) s += 9;
  if (p.verified) s += 8;
  if (p.securityLevel === 'high') s += 5;
  else if (p.securityLevel === 'medium') s += 2;

  // social proof
  if (p.rating) s += (p.rating - 3) * 4;
  if (p.reports.length) s -= 15;

  // explicit preferences
  if (f.types.length && f.types.includes(p.type)) s += 6;
  if (f.furnished === 'yes' && p.furnished) s += 5;
  if (p.available) s += 4;

  return s;
}

export function matchReasons(p, f) {
  const out = [];
  if (p.price <= f.min + (f.max - f.min) * 0.55) out.push('Well under your budget');
  if (p.km <= 1.5) out.push('Walking distance to campus');
  else if (p.km <= f.maxDistance * 0.5) out.push('Close to campus');
  if (p.electricity && p.water) out.push('Light and water sorted');
  if (p.verified) out.push('Verified listing');
  if (p.rating >= 4.5) out.push(`Rated ${p.rating} by past tenants`);
  if (p.securityLevel === 'high') out.push('Strong security');
  const overhead = (p.cost.total - p.price) / p.price;
  if (overhead < 0.15) out.push('Low extra fees');
  return out.slice(0, 3);
}

// ---------- Natural language search ----------
// "self-contained under 500k near OAU with water and good security"
export function parseQuery(text, base = DEFAULT_FILTERS) {
  const t = ' ' + text.toLowerCase().replace(/[,]/g, ' ') + ' ';
  const f = { ...base, q: '' };
  const found = [];

  // university — remember which words were consumed so they don't leak into
  // the keyword filter (matching "oau" against a listing title finds nothing)
  const consumed = [];
  for (const u of UNIVERSITIES) {
    const short = u.short.toLowerCase();
    const cityWord = u.city.split(',')[0].toLowerCase();
    const hitShort = new RegExp(`\\b${short}\\b`).test(t);
    const hitName = t.includes(u.name.toLowerCase());
    const hitCity = new RegExp(`\\b${cityWord}\\b`).test(t);
    if (hitShort || hitName || hitCity) {
      f.uniId = u.id;
      found.push(`Campus: ${u.short}`);
      consumed.push(short, u.name.toLowerCase(), cityWord);
      break;
    }
  }
  // every campus token is noise for keyword search, not just the matched one
  for (const u of UNIVERSITIES) consumed.push(u.short.toLowerCase());

  // money — 500k, ₦500,000, 1.2m, "between 300k and 600k"
  const moneyRe = /(?:₦|n)?\s*(\d+(?:\.\d+)?)\s*(k|m|million|thousand)?\b/g;
  const amounts = [];
  let m;
  while ((m = moneyRe.exec(t))) {
    let v = parseFloat(m[1]);
    const unit = m[2];
    if (unit === 'k' || unit === 'thousand') v *= 1000;
    else if (unit === 'm' || unit === 'million') v *= 1000000;
    else if (v < 50) continue; // "2 bedrooms", "3 km" etc.
    if (v >= 20000) amounts.push(v);
  }
  const between = /\bbetween\b|\bfrom\b|\b-\b|\bto\b/.test(t);
  if (amounts.length >= 2 && between) {
    f.min = Math.min(amounts[0], amounts[1]);
    f.max = Math.max(amounts[0], amounts[1]);
    found.push(`Budget: ${fmtK(f.min)}–${fmtK(f.max)}`);
  } else if (amounts.length) {
    const cap = amounts[0];
    if (/\bunder|below|less than|max|up to|within\b/.test(t)) {
      f.max = cap;
      found.push(`Under ${fmtK(cap)}`);
    } else if (/\bover|above|more than|from\b/.test(t)) {
      f.min = cap;
      found.push(`Over ${fmtK(cap)}`);
    } else {
      f.max = cap;
      found.push(`Under ${fmtK(cap)}`);
    }
  }

  // room type
  const typeMap = [
    ['self-contained', /self[\s-]?contain(ed)?|self con/],
    ['single', /single room|single/],
    ['shared', /shared|sharing|flatmate|roommate/],
    ['hostel', /hostel/],
    ['apartment', /apartment|flat|\bbq\b/],
  ];
  const types = [];
  for (const [id, re] of typeMap) if (re.test(t)) types.push(id);
  if (types.length) {
    f.types = types;
    found.push(`Type: ${types.join(', ')}`);
  }

  // bedrooms
  const bed = t.match(/(\d+)\s*(?:bed|bedroom|bedrooms|br)\b/);
  if (bed) {
    f.bedrooms = parseInt(bed[1], 10);
    found.push(`${f.bedrooms}+ bedrooms`);
  }

  // distance
  const dist = t.match(/(?:within|under|less than|<)\s*(\d+(?:\.\d+)?)\s*(km|kilometre|kilometer|min|minute)/);
  if (dist) {
    const v = parseFloat(dist[1]);
    f.maxDistance = /min/.test(dist[2]) ? +(v * 0.08).toFixed(1) : v;
    found.push(`Within ${f.maxDistance} km`);
  } else if (/\bnear campus|close to campus|walking distance|near school\b/.test(t)) {
    f.maxDistance = 2;
    found.push('Near campus');
  }

  // amenities / flags
  if (/\bwater\b|borehole|running water/.test(t)) {
    f.water = true;
    found.push('Water');
  }
  if (/\blight\b|electricity|power|prepaid|meter/.test(t)) {
    f.electricity = true;
    found.push('Electricity');
  }
  if (/\bfurnish/.test(t)) {
    f.furnished = /\bun\s?furnish/.test(t) ? 'no' : 'yes';
    found.push(f.furnished === 'yes' ? 'Furnished' : 'Unfurnished');
  }
  if (/good security|secure|safe|24\/7|gateman|cctv/.test(t)) {
    f.verifiedOnly = false;
    found.push('Good security');
    f._securityBias = true;
  }
  if (/verified|trusted|legit/.test(t)) {
    f.verifiedOnly = true;
    found.push('Verified only');
  }

  // leftover free text
  const stop = /\b(find|me|a|an|the|for|with|and|near|under|below|close|to|campus|school|good|please|show|looking|i|want|need|room|rooms|in|at|around|my|budget|is|of|₦|naira|per|year|session|that|has|have)\b/g;
  const consumedRe = consumed.length
    ? new RegExp(`\\b(${consumed.filter(Boolean).map(escapeRe).join('|')})\\b`, 'g')
    : null;
  let rest = t
    .replace(/(?:₦|n)?\s*\d+(?:\.\d+)?\s*(k|m|million|thousand)?/g, ' ')
    .replace(/self[\s-]?contain(ed)?|single|shared|hostel|apartment|flat/g, ' ')
    .replace(/water|electricity|light|power|prepaid|meter|furnished|unfurnished|security|secure|safe|cctv|gateman|verified/g, ' ')
    .replace(stop, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (consumedRe) rest = rest.replace(consumedRe, ' ').replace(/\s+/g, ' ').trim();

  // Only keep leftover text as a keyword if it actually matches something —
  // a stray word must never silently zero out the results.
  // A leftover word is only worth filtering on if some listing actually
  // contains it. Otherwise it silently zeroes the results, which is the
  // worst possible outcome for a natural-language search.
  if (rest.length > 2) {
    const hay = (p) => `${p.title} ${p.area} ${p.typeLabel} ${p.amenities.join(' ')}`.toLowerCase();
    const words = rest.split(' ').filter((w) => w.length > 2);
    const useful = words.filter((w) => PROPERTIES.some((p) => hay(p).includes(w)));
    if (useful.length) {
      f.q = useful.join(' ');
      found.push(`Keyword: ${f.q}`);
    }
  }

  return { filters: f, chips: found };
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function fmtK(n) {
  if (n >= 1000000) return `₦${(n / 1000000).toFixed(n % 1000000 ? 1 : 0)}m`;
  return `₦${Math.round(n / 1000)}k`;
}
