/* Raahi home page: list trips and create new ones.
   Trips are stored on the server behind the password, never in the repo. */
const WORKER_URL = 'https://raahi-worker.prashant-balepur.workers.dev';
const TOKEN_KEY  = 'raahi_write_token';
const LIST_KEY   = 'raahi_trip_list';
const JAPAN = {
  id: 'japan-2026', name: 'Japan', season: 'Summer 2026', startDate: '2026-06-09', endDate: '2026-06-23',
  cities: ['Tokyo', 'Mt. Fuji', 'Kyoto', 'Kobe', 'Hiroshima'], img: 'hero.jpg',
};
// Time zones for countries that have one main zone; others use the device's zone.
const ZONES = { ES: 'Europe/Madrid', PT: 'Europe/Lisbon', FR: 'Europe/Paris', IT: 'Europe/Rome', DE: 'Europe/Berlin',
  GB: 'Europe/London', IE: 'Europe/Dublin', NL: 'Europe/Amsterdam', CH: 'Europe/Zurich', GR: 'Europe/Athens',
  JP: 'Asia/Tokyo', IN: 'Asia/Kolkata', TH: 'Asia/Bangkok', VN: 'Asia/Ho_Chi_Minh', PE: 'America/Lima' };

const $ = s => document.querySelector(s);
const token = () => localStorage.getItem(TOKEN_KEY) || '';
const auth = (extra = {}) => ({ ...extra, Authorization: `Bearer ${token()}` });
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const noon = d => new Date(d + 'T12:00:00Z');
const addDays = (d, n) => new Date(noon(d).getTime() + n * 86400000).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((noon(b) - noon(a)) / 86400000);
const short = d => noon(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function cachedTrips() {
  try { return JSON.parse(localStorage.getItem(LIST_KEY)) || []; } catch { return []; }
}

function render(trips) {
  const all = new Map([[JAPAN.id, JAPAN]]);
  trips.forEach(t => all.set(t.id, { ...all.get(t.id), ...t }));
  const tiles = [...all.values()].sort((a, b) => b.startDate.localeCompare(a.startDate)).map(t => `
    <a href="trip.html?trip=${encodeURIComponent(t.id)}" class="trip-tile">
      <div class="trip-tile-img">${t.img ? `<img src="${esc(t.img)}" alt="">` : '<div style="height:100%;background:linear-gradient(135deg,#1a1a2e,#44406b)"></div>'}</div>
      <div class="trip-tile-overlay"></div>
      <div class="trip-tile-content">
        <span class="trip-tile-season">${esc(t.season)}</span>
        <h2 class="trip-tile-name">${esc(t.name)}</h2>
        <p class="trip-tile-route">${esc((t.cities || []).join(' · '))}</p>
        <div class="trip-tile-meta"><span>${short(t.startDate)} – ${short(t.endDate)}</span><span>${daysBetween(t.startDate, t.endDate) + 1} days</span></div>
      </div>
    </a>`).join('');
  $('#trips-grid').innerHTML = tiles + `
    <button type="button" class="trip-tile trip-tile-placeholder" id="new-trip-btn">
      <div class="trip-tile-placeholder-inner"><span style="font-size:2rem">+</span><span>Start a Journey</span></div>
    </button>`;
  $('#new-trip-btn').addEventListener('click', () => {
    if (!token()) return unlock();
    $('#new-trip-modal').classList.add('open');
  });
  $('#unlock-btn').textContent = token() ? 'Lock this device' : '🔒 Unlock my trips';
}

async function refresh() {
  if (!token()) return render([]);
  render(cachedTrips());
  try {
    const res = await fetch(`${WORKER_URL}/api/trips`, { headers: auth() });
    if (res.status === 401) { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(LIST_KEY); return render([]); }
    if (!res.ok) return;
    const trips = await res.json();
    localStorage.setItem(LIST_KEY, JSON.stringify(trips));
    render(trips);
  } catch { /* offline: keep the cached list */ }
}

async function unlock() {
  const value = prompt('Enter your Raahi password');
  if (!value) return;
  try {
    const res = await fetch(`${WORKER_URL}/api/trips`, { headers: { Authorization: `Bearer ${value.trim()}` } });
    if (!res.ok) return alert(res.status === 401 ? 'Wrong password' : 'Could not reach the server');
    localStorage.setItem(TOKEN_KEY, value.trim());
    refresh();
  } catch { alert('Could not reach the server'); }
}

async function findCity(name) {
  const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(name)}&limit=5&lang=en`);
  const data = res.ok ? await res.json() : { features: [] };
  const hit = data.features.find(f => ['city', 'town', 'village', 'island'].includes(f.properties.osm_value)) || data.features[0];
  if (!hit) throw new Error(`Couldn't find "${name}" on the map`);
  const [lng, lat] = hit.geometry.coordinates;
  let img = '';
  const title = hit.properties.name || name;
  // A shared name (Córdoba) gives a list page with no picture, so retry with the country
  for (const page of [title, `${title}, ${hit.properties.country}`]) {
    try {
      const wiki = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(page)}`);
      if (wiki.ok) img = (await wiki.json()).thumbnail?.source || '';
    } catch { /* picture is optional */ }
    if (img) break;
  }
  return { name: hit.properties.name || name, country: hit.properties.country || '', code: hit.properties.countrycode || '', lat, lng, img };
}

function buildTrip(id, f, first, last) {
  const nights = daysBetween(f.depart, f.ret) - 1;
  const same = first.name.toLowerCase() === last.name.toLowerCase();
  const stops = same ? [['c1', first, nights]] : [['c1', first, Math.ceil(nights / 2)], ['c2', last, Math.floor(nights / 2)]];
  const place = (name, emoji, extra) => ({ name, emoji, color: '#78716c', bg: '#f5f0e8', img: '', lat: null, lng: null, ...extra });
  const places = { transit: place('In Transit', '✈️'), home: place('Home', '🏠') };
  const colors = ['#1e3a5f', '#c53d2d'];
  const day = (date, placeKey, title) => ({ date, placeKey, title, stay: null, schedule: [], wishlist: [] });
  const days = [day(f.depart, 'transit', 'Departure Day')];
  const route = [];
  let date = addDays(f.depart, 1);
  stops.forEach(([key, c, n], i) => {
    places[key] = place(c.name, '🏙️', { color: colors[i], lat: c.lat, lng: c.lng, country: c.country, img: c.img });
    route.push({ key, city: c.name, nights: n, dates: `${short(date)}–${short(addDays(date, n))}` });
    for (let d = 1; d <= n; d++, date = addDays(date, 1)) days.push(day(date, key, `${c.name} Day ${d}`));
  });
  days.push(day(f.ret, 'home', 'Return Day'));
  days.forEach((d, i) => d.dayNum = i + 1);

  const leg = (from, to, date2) => ({ flight: '', departAirport: from, arriveAirport: to, departDate: date2, departTime: '', arriveDate: '', arriveTime: '' });
  const [home, into, outof] = [f.home, f.into, f.outof].map(v => v.trim().toUpperCase());
  const bookings = (home && into && outof) ? [{
    id: 'u' + Date.now().toString(36), category: 'flight', icon: 'plane', title: 'Flights', confirmation: '',
    colorKey: 'transit', cost: '', notes: '', outbound: leg(home, into, f.depart), inbound: leg(outof, home, f.ret),
  }] : [];

  const month = noon(f.depart).getUTCMonth();
  const season = ['Winter', 'Winter', 'Spring', 'Spring', 'Spring', 'Summer', 'Summer', 'Summer', 'Fall', 'Fall', 'Fall', 'Winter'][month];
  return {
    meta: { id, owner: 'owner', name: f.name.trim(), season: `${season} ${f.depart.slice(0, 4)}`,
      startDate: f.depart, endDate: f.ret, duration: days.length, travelers: Number(f.travelers) || 1,
      timeZone: ZONES[first.code.toUpperCase()] || '', version: 10, savedAt: new Date().toISOString() },
    places, route, days, bookings, transitTimes: {},
  };
}

async function createTrip(event) {
  event.preventDefault();
  const form = event.target;
  const f = Object.fromEntries(new FormData(form));
  const error = $('#new-trip-error');
  const button = form.querySelector('button[type=submit]');
  error.textContent = '';
  if (daysBetween(f.depart, f.ret) < 3) { error.textContent = 'The return date must be at least 3 days after you leave.'; return; }
  button.disabled = true;
  try {
    const slug = f.name.normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'trip';
    let id = `${slug}-${f.depart.slice(0, 4)}`;
    // Never write over an existing trip
    const existing = await fetch(`${WORKER_URL}/api/trip/${id}/data`, { headers: auth() });
    if (existing.status === 200) id += '-' + Date.now().toString(36);
    else if (existing.status !== 404) throw new Error('Could not reach the server');
    const [first, last] = [await findCity(f.first), await findCity(f.last)];
    const trip = buildTrip(id, f, first, last);
    const saved = await fetch(`${WORKER_URL}/api/trip/${id}/data`, {
      method: 'PUT', headers: auth({ 'Content-Type': 'application/json' }), body: JSON.stringify(trip),
    });
    if (!saved.ok) throw new Error('The trip could not be saved');
    $('#new-trip-modal').classList.remove('open');
    form.reset();
    button.disabled = false;
    showOnboarding(id);
    refresh();
  } catch (e) {
    error.textContent = e.message;
    button.disabled = false;
  }
}

let onboardingId = '';

function showOnboarding(id) {
  onboardingId = id;
  $('#onboard-open').href = `trip.html?trip=${id}#bookings`;
  $('#paste-status').textContent = '';
  $('#paste-text').value = '';
  $('#onboard-modal').classList.add('open');
}

async function readPasted() {
  const text = $('#paste-text').value.trim();
  const status = $('#paste-status');
  if (!text) { status.textContent = 'Paste a confirmation first.'; return; }
  const button = $('#paste-add');
  button.disabled = true;
  status.textContent = 'Reading…';
  try {
    const res = await fetch(`${WORKER_URL}/api/parse`, {
      method: 'POST', headers: auth({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ text, tripId: onboardingId }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    status.textContent = `Found: ${data.name}${data.count > 1 ? ` (${data.count} flights)` : ''}. Review it on your trip, or paste another.`;
    $('#paste-text').value = '';
  } catch (e) {
    status.textContent = e.message || 'Could not read that. Try again.';
  }
  button.disabled = false;
}

$('#paste-add').addEventListener('click', readPasted);
$('#copy-address').addEventListener('click', async e => {
  try {
    await navigator.clipboard.writeText('bookings@heyraahi.com');
    e.target.textContent = 'Copied';
  } catch { /* the address is on screen */ }
});
$('#unlock-btn').addEventListener('click', () => {
  if (!token()) return unlock();
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(LIST_KEY);
  refresh();
});
$('#new-trip-close').addEventListener('click', () => $('#new-trip-modal').classList.remove('open'));
$('#new-trip-form').addEventListener('submit', createTrip);
refresh();
