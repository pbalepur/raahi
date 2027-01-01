/* ============================================================
   Raahi — Travel Itinerary App  (v4)
   Data-driven · Leaflet map · Slide-in panel · Export/Import
   ============================================================ */

const APP_VERSION = 'v81';

// ── Activity type config (UI only — not trip data) ──
const ITEM_TYPES = {
  flight:     { icon: '✈️',  label: 'Flight',     color: '#6366f1' },
  hotel:      { icon: '🏨',  label: 'Hotel',      color: '#8b5cf6' },
  train:      { icon: '🚅',  label: 'Train',      color: '#0284c7' },
  bus:        { icon: '🚌',  label: 'Bus',        color: '#0d9488' },
  walk:       { icon: '🚶',  label: 'Walk',       color: '#65a30d' },
  taxi:       { icon: '🚕',  label: 'Taxi/Car',   color: '#d97706' },
  attraction: { icon: '⛩️',  label: 'See',        color: '#c53d2d' },
  food:       { icon: '🍽️',  label: 'Food',       color: '#ea580c' },
  shopping:   { icon: '🛍️',  label: 'Shopping',   color: '#db2777' },
  event:      { icon: '🎵',  label: 'Event',      color: '#7c3aed' },
  buffer:     { icon: '⏳',  label: 'Buffer',     color: '#78716c' },
  checkin:    { icon: '🔑',  label: 'Check-in',   color: '#8b5cf6' },
  checkout:   { icon: '🧳',  label: 'Check-out',  color: '#64748b' },
};

// ── SVG Icons ──
const ICONS = {
  plane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
  hotel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z"/><path d="m9 16 .348-.24c1.465-1.013 3.84-1.013 5.304 0L15 16"/><path d="M8 7h.01M16 7h.01M12 7h.01M12 11h.01M16 11h.01M8 11h.01"/></svg>',
  train: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="16" rx="2"/><path d="M4 11h16M12 3v8M8 19l-2 3M16 19l2 3M9 15h.01M15 15h.01"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M17 7H7M17 7v10"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  mapPin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
};

// ===================================================================
//  UTILITIES
// ===================================================================

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const fmtDate  = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const fmtDay   = new Intl.DateTimeFormat('en-US', { day: 'numeric' });
const fmtMonth = new Intl.DateTimeFormat('en-US', { month: 'short' });
const fmtWkday = new Intl.DateTimeFormat('en-US', { weekday: 'short' });

function parseDate(str) { return new Date(str + 'T12:00:00'); }

// "Today" and "now" in the trip's time zone, so the current-day marker is right
// wherever the viewer is. Falls back to the device's zone.
function tripTimeZone() {
  return trip?.meta?.timeZone || (TRIP_ID === 'japan-2026' ? 'Asia/Tokyo' : undefined);
}

function todayInTrip() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: tripTimeZone(), year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());
}

function nowMinutesInTrip() {
  const [h, m] = new Intl.DateTimeFormat('en-GB', {
    timeZone: tripTimeZone(), hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(new Date()).split(':').map(Number);
  return h * 60 + m;
}

// Country to add to map searches: the place's own, else the trip's.
function regionFor(placeKey) {
  return trip?.places?.[placeKey]?.country || trip?.meta?.region
    || (TRIP_ID === 'japan-2026' ? 'Japan' : '');
}

function withRegion(query, placeKey) {
  const region = regionFor(placeKey);
  return region ? `${query}, ${region}` : query;
}

function mapsUrl(query, placeKey) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(withRegion(query, placeKey))}`;
}

function generateId() {
  return 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function to12h(t24) {
  if (!t24) return '';
  const parts = String(t24).split(':').map(Number);
  if (parts.length < 2 || isNaN(parts[0])) return '';
  const [hh, mm] = parts;
  const ampm = hh >= 12 ? 'PM' : 'AM';
  const h = hh % 12 || 12;
  return `${h}:${String(mm).padStart(2, '0')} ${ampm}`;
}

function ampmLabel(ampm) {
  if (!ampm) return '';
  const map = { AM: 'Morning', PM: 'Afternoon', EVE: 'Evening' };
  return map[ampm.toUpperCase()] || ampm;
}

function detectType(text) {
  const t = text.toLowerCase();
  if (/\bua\s?\d|flight|depart.*airport|arrive.*airport|\bnrt\b|\bsfo\b|airport transfer|boeing/i.test(t)) return 'flight';
  if (/shinkansen|\btrain\b|\brail\b|\bjr\b/i.test(t)) return 'train';
  if (/\bbus\b|highway bus/i.test(t)) return 'bus';
  if (/\bwalk\b|stroll|walking/i.test(t)) return 'walk';
  if (/taxi|uber|transfer|move bags|\bcab\b|\bcar\b|ride/i.test(t)) return 'taxi';
  if (/dinner|lunch|breakfast|meal|eat|ramen|food|cafe|restaurant|okonomiyaki|dining|food hall/i.test(t)) return 'food';
  if (/shop|market|department store|nishiki|tsukiji|kappabashi/i.test(t)) return 'shopping';
  if (/concert|performance|festival|music|theater|hall|choir|exchange/i.test(t)) return 'event';
  if (/buffer|free|flexible|optional|pending|settle|packing/i.test(t)) return 'buffer';
  if (/check.?in|check.?out|hotel|aloft|toranomon|ubuya|ace hotel|crowne|hilton|marriott/i.test(t)) return 'hotel';
  return 'attraction';
}

// Find the days that belong to a specific route segment (by index).
// Handles repeated places (e.g. Tokyo appears twice at different points).
function getRouteSegmentDays(routeIdx) {
  const stop = trip.route[routeIdx];
  if (!stop) return [];

  // Find consecutive days for this place starting from where previous segments end
  let dayOffset = 0;
  for (let r = 0; r < routeIdx; r++) {
    dayOffset += trip.route[r].nights + (r === 0 ? 1 : 0); // first segment includes arrival day
  }
  if (routeIdx === 0) dayOffset = 0;

  // Simpler approach: use dates. Parse the route "dates" field or just match by placeKey + contiguous block.
  // Best approach: find contiguous runs of days with this placeKey
  const runs = [];
  let currentRun = null;
  trip.days.forEach((d, i) => {
    if (d.placeKey === stop.key) {
      if (!currentRun) currentRun = { start: i, days: [d] };
      else currentRun.days.push(d);
    } else {
      if (currentRun) { runs.push(currentRun); currentRun = null; }
    }
  });
  if (currentRun) runs.push(currentRun);

  // Match the Nth run of this placeKey to the Nth route entry with this key
  let matchIdx = 0;
  for (let r = 0; r < routeIdx; r++) {
    if (trip.route[r].key === stop.key) matchIdx++;
  }

  return runs[matchIdx]?.days || [];
}

// ===================================================================
//  DATA LAYER
// ===================================================================

const TRIP_ID = (() => {
  const id = new URLSearchParams(location.search).get('trip') || '';
  return /^[a-z0-9-]{1,60}$/.test(id) ? id : 'japan-2026';
})();
// Japan keeps its original storage keys so nothing saved on a device is lost.
const KEY_SUFFIX     = TRIP_ID === 'japan-2026' ? '' : `:${TRIP_ID}`;
const STORE_KEY      = 'raahi_v4_trip' + KEY_SUFFIX;
const EDITS_KEY      = 'raahi_v4_edits' + KEY_SUFFIX;
const WRITE_TOKEN_KEY = 'raahi_write_token';

let trip = null;       // The full trip data
let userEdits = {};    // User overrides per day

// IEP (Itinerary Edit Panel) state
let iepOpen        = false;
let iepSegments    = [];     // [{segId, key, nights}] — staged changes
let iepDepartDate  = '';     // YYYY-MM-DD
let iepReturnDate  = '';     // YYYY-MM-DD
let iepPendingDel  = null;   // segId showing remove confirmation
let iepDelStack    = [];     // [{seg, index}] undo stack
let iepAutoBalance = false;  // when true, last segment absorbs surplus/deficit
let iepAddingPlace = false;  // add-place modal was opened from IEP

function loadTrip() {
  try {
    const stored = localStorage.getItem(STORE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return null;
}

// Write to localStorage only — used during migrations and silent refreshes
function saveLocal() {
  localStorage.setItem(STORE_KEY, JSON.stringify(trip));
}

// Write to localStorage + push to remote — used for explicit user edits
function saveTrip() {
  if (!trip.meta) trip.meta = {};
  trip.meta.savedAt = new Date().toISOString();
  saveLocal();
  pushTripToWorker();
}

// ─── Edit-mode helpers ────────────────────────────────────────────────────────

function getWriteToken() {
  return localStorage.getItem(WRITE_TOKEN_KEY) || '';
}

function authHeaders(extra = {}) {
  return { ...extra, 'Authorization': `Bearer ${getWriteToken()}` };
}

function isEditMode() {
  return !!getWriteToken();
}

function applyEditModeClass() {
  document.body.classList.toggle('is-edit',     isEditMode());
  document.body.classList.toggle('is-readonly', !isEditMode());
}

function exitEditMode() {
  localStorage.removeItem(WRITE_TOKEN_KEY);
  applyEditModeClass();
  renderEditModeBtn();
  showToast('View-only mode');
}

// ─── Remote sync ─────────────────────────────────────────────────────────────

// ── KV push helpers ───────────────────────────────────────────────────────────

function _doPush(token) {
  const payload = { ...trip, _userEdits: userEdits };
  return fetch(`${WORKER_URL}/api/trip/${TRIP_ID}/data`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify(payload),
  }).then(res => {
    if (res.status === 401 || res.status === 403) {
      exitEditMode();
      showToast('Edit access denied — switched to view only');
    }
    return res;
  }).catch(() => {});
}

// Debounced push — coalesces rapid edits (typing, stepper clicks) into one write
let _pushTimer = null;
function pushTripToWorker() {
  const token = getWriteToken();
  if (!token) return;
  clearTimeout(_pushTimer);
  _pushTimer = setTimeout(() => _doPush(token), 3000);
}

// Immediate push — for manual sync and on-load flush. Cancels any pending debounce.
async function pushTripToWorkerNow() {
  const token = getWriteToken();
  if (!token) return;
  clearTimeout(_pushTimer);
  _pushTimer = null;
  return _doPush(token);
}

// ── AI day summary ────────────────────────────────────────────────────────────
// Generates a one-sentence natural preview for a day card by calling the worker,
// which uses Claude Haiku. Stores in trip.days[idx].aiSummary and saves.
// Fire-and-forget safe — errors are silently swallowed.
async function generateDaySummary(dayIdx) {
  const day   = trip.days[dayIdx];
  if (!day || day.placeKey === 'home') return;
  const place = trip.places[day.placeKey];
  if (!place) return;

  const schedule = getSchedule(dayIdx);
  const travel = travelForDay(day);
  const stayBooking = getStayBookingForDate(day.date);
  const hotel = day.stay?.hotel || stayBooking?.title || '';

  const weekday = new Date(day.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long' });

  try {
    const res = await fetch(`${WORKER_URL}/api/trip/${TRIP_ID}/summarize-day`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        date:          day.date,
        weekday,
        place:         place.name,
        hotel:         hotel || '',
        travel:        travel.map(t => `${ITEM_TYPES[t.mode]?.label || ''} — ${t.summary}`).join('; '),
        scheduleItems: schedule.map(i => ({ title: i.title, time: i.time, ampm: i.ampm })),
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return;
    const { summary } = await res.json();
    if (summary) {
      day.aiSummary = summary;
      saveTrip();
      renderDayList(getActiveFilter());
    }
  } catch { /* silently ignore — fallback to count display */ }
}

// Generate summaries for all days that don't have one yet (background, non-blocking).
function backfillDaySummaries() {
  trip.days.forEach((day, idx) => {
    if (!day.aiSummary && day.placeKey !== 'home') {
      // Stagger requests to avoid hammering the API
      setTimeout(() => generateDaySummary(idx), idx * 800);
    }
  });
}

// Fetch full trip data from Cloudflare KV.
// Returns { trip, userEdits } or null on failure.
async function fetchRemoteTrip() {
  try {
    const res = await fetch(`${WORKER_URL}/api/trip/${TRIP_ID}/data`, {
      headers: authHeaders(),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const remoteEdits = data._userEdits || null;
    delete data._userEdits;
    return { trip: data, userEdits: remoteEdits };
  } catch {
    return null;
  }
}

function loadEdits() {
  try { return JSON.parse(localStorage.getItem(EDITS_KEY) || '{}'); }
  catch { return {}; }
}

function saveEdits() {
  // Bump savedAt so other devices know userEdits changed
  if (!trip.meta) trip.meta = {};
  trip.meta.savedAt = new Date().toISOString();
  saveLocal();
  localStorage.setItem(EDITS_KEY, JSON.stringify(userEdits));
  // Debounced push — userEdits travel with trip in the payload
  pushTripToWorker();
}

// Get schedule + wishlist for a day, with user edits merged
function getSchedule(dayIdx) {
  const day = trip.days[dayIdx];
  const edits = userEdits[dayIdx];
  const deleted = edits ? new Set(edits.deletedSchedule || []) : new Set();
  const base  = (day.schedule || []).filter(i => !deleted.has(i.id));
  const added = edits ? (edits.addedSchedule || []) : [];
  return [...base, ...added, ...hotelActivitiesForDay(day.date), ...activityBookingsForDay(day.date)];
}

// Returns virtual schedule items for hotel check-in / check-out bookings on `date`.
// These are backed by trip.bookings (not userEdits) so they stay in sync with the
// hotel booking automatically. fromBookingId lets handlers distinguish them.
function hotelActivitiesForDay(date) {
  if (!date || !trip.bookings) return [];
  return trip.bookings
    .filter(b => b.category === 'activity' &&
                 (b.checkType === 'in' || b.checkType === 'out') &&
                 b.activityDate === date)
    .map(b => ({
      id:            b.id,
      type:          b.checkType === 'in' ? 'checkin' : 'checkout',
      title:         b.title,
      time:          b.activityTime || (b.checkType === 'in' ? '15:00' : '12:00'),
      ampm:          null,
      status:        'confirmed',
      notes:         b.notes         || '',
      confirmation:  b.confirmation  || '',
      url:           b.url           || '',
      fromBookingId: b.id,
    }));
}

// Returns virtual schedule items for independently-confirmed activity bookings
// on `date` (concerts, tours, restaurants, etc.).  These are backed by
// trip.bookings — fromBookingId lets the panel render an ✎ Edit button and
// write time changes back to the booking.  autoGenerated items (hotel
// check-in/out) are handled separately by hotelActivitiesForDay().
function activityBookingsForDay(date) {
  if (!date || !trip.bookings) return [];
  // Map booking icon → ITEM_TYPES key so concerts get 🎵, food gets 🍽️ etc.
  const iconToType = { calendar: 'event', food: 'food', shopping: 'shopping' };
  // Avoid duplicating anything already emitted by hotelActivitiesForDay
  const alreadyLinked = new Set(hotelActivitiesForDay(date).map(i => i.id));
  return trip.bookings
    .filter(b =>
      b.category === 'activity' &&
      !b.autoGenerated &&
      b.activityDate === date &&
      !alreadyLinked.has(b.id)
    )
    .map(b => ({
      id:            b.id,
      type:          iconToType[b.icon] || 'attraction',
      title:         b.title,
      time:          b.activityTime || null,
      ampm:          null,
      status:        'confirmed',
      notes:         b.notes        || '',
      confirmation:  b.confirmation || '',
      url:           b.url          || '',
      fromBookingId: b.id,
    }));
}

function getWishlist(dayIdx) {
  const day = trip.days[dayIdx];
  const edits = userEdits[dayIdx];
  if (!edits) return [...(day.wishlist || [])];
  const deleted = new Set(edits.deletedWishlist || []);
  const base = (day.wishlist || []).filter(i => !deleted.has(i.id));
  const added = (edits.addedWishlist || []);
  return [...base, ...added];
}

function ensureEdits(dayIdx) {
  if (!userEdits[dayIdx]) {
    userEdits[dayIdx] = {
      addedSchedule: [], deletedSchedule: [],
      addedWishlist: [], deletedWishlist: [],
    };
  }
}

function addScheduleItem(dayIdx, item) {
  ensureEdits(dayIdx);
  userEdits[dayIdx].addedSchedule.push(item);
  saveEdits();
}

function addWishlistItem(dayIdx, item) {
  ensureEdits(dayIdx);
  userEdits[dayIdx].addedWishlist.push(item);
  saveEdits();
}

function deleteScheduleItem(dayIdx, itemId) {
  ensureEdits(dayIdx);
  const addedIdx = userEdits[dayIdx].addedSchedule.findIndex(i => i.id === itemId);
  if (addedIdx >= 0) {
    userEdits[dayIdx].addedSchedule.splice(addedIdx, 1);
  } else {
    userEdits[dayIdx].deletedSchedule.push(itemId);
  }
  saveEdits();
}

function deleteWishlistItem(dayIdx, itemId) {
  ensureEdits(dayIdx);
  const addedIdx = userEdits[dayIdx].addedWishlist.findIndex(i => i.id === itemId);
  if (addedIdx >= 0) {
    userEdits[dayIdx].addedWishlist.splice(addedIdx, 1);
  } else {
    userEdits[dayIdx].deletedWishlist.push(itemId);
  }
  saveEdits();
}

function promoteToSchedule(dayIdx, itemId, time, ampm) {
  const wishlist = getWishlist(dayIdx);
  const item = wishlist.find(i => i.id === itemId);
  if (!item) return;
  deleteWishlistItem(dayIdx, itemId);
  const schedItem = { ...item, id: generateId(), time: time || null, ampm: ampm || null, status: 'tentative' };
  addScheduleItem(dayIdx, schedItem);
  saveEdits();
}

function demoteToWishlist(dayIdx, itemId) {
  const schedule = getSchedule(dayIdx);
  const item = schedule.find(i => i.id === itemId);
  if (!item) return;
  deleteScheduleItem(dayIdx, itemId);
  const wlItem = { ...item, id: generateId(), time: null, ampm: null, status: 'wishlist' };
  addWishlistItem(dayIdx, wlItem);
  saveEdits();
}

function moveItemToDay(fromDayIdx, toDayIdx, itemId, isSchedule) {
  if (isSchedule) {
    const items = getSchedule(fromDayIdx);
    const item = items.find(i => i.id === itemId);
    if (!item) return;
    deleteScheduleItem(fromDayIdx, itemId);
    addScheduleItem(toDayIdx, { ...item, id: generateId() });
  } else {
    const items = getWishlist(fromDayIdx);
    const item = items.find(i => i.id === itemId);
    if (!item) return;
    deleteWishlistItem(fromDayIdx, itemId);
    addWishlistItem(toDayIdx, { ...item, id: generateId() });
  }
  saveEdits();
}

// ===================================================================
//  EXPORT / IMPORT
// ===================================================================

// ─── Edit-mode toggle button ──────────────────────────────────────────────────

function renderEditModeBtn() {
  $$('.edit-mode-btn').forEach(btn => {
    if (isEditMode()) {
      btn.textContent = '✏️ Editing';
      btn.title = 'Exit edit mode';
      btn.classList.add('is-active');
    } else {
      btn.textContent = '🔒 View only';
      btn.title = 'Enter edit mode';
      btn.classList.remove('is-active');
    }
  });
}

function handleEditModeBtnClick() {
  if (isEditMode()) {
    if (confirm('Exit edit mode? You can re-enter with your PIN.')) exitEditMode();
  } else {
    openEditPinModal();
  }
}

function openEditPinModal() {
  const modal = $('#edit-pin-modal');
  if (!modal) return;
  modal.classList.add('open');
  const input = modal.querySelector('.epm-input');
  if (input) { input.value = ''; setTimeout(() => input.focus(), 50); }
}

function closeEditPinModal() {
  $('#edit-pin-modal')?.classList.remove('open');
}

// ─── Export / Import ──────────────────────────────────────────────────────────

function exportTrip() {
  // Merge user edits into a clean copy
  const exportData = JSON.parse(JSON.stringify(trip));
  exportData.days.forEach((day, idx) => {
    day.schedule = getSchedule(idx);
    day.wishlist = getWishlist(idx);
  });
  // Bundle the write token so importing on a new device preserves edit access
  const token = getWriteToken();
  if (token) exportData._writeToken = token;
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `raahi-${trip.meta.name.toLowerCase()}-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Trip exported');
}

function importTrip(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (!data.meta || !data.days || !data.places) {
        showToast('Invalid trip file — missing required fields');
        return;
      }
      if ((data.meta.id || 'japan-2026') !== TRIP_ID) {
        showToast('That file belongs to a different trip');
        return;
      }
      // Confirm before overwriting
      const dayCount = data.days?.length || 0;
      const tripName = data.meta?.name || 'Unknown';
      if (!confirm(`Import "${tripName}" (${dayCount} days)? This will replace your current trip data.`)) {
        return;
      }
      trip = data;
      userEdits = {};
      // Restore write token if bundled in export
      if (data._writeToken) {
        localStorage.setItem(WRITE_TOKEN_KEY, data._writeToken);
        delete trip._writeToken;
      }
      saveTrip();
      saveEdits();
      showToast('Trip imported — refreshing...');
      setTimeout(() => location.reload(), 800);
    } catch (err) {
      showToast('Failed to parse JSON file');
    }
  };
  reader.readAsText(file);
}

// ===================================================================
//  RENDER: Leaflet Route Map
// ===================================================================

let routeMap = null;

function renderRouteMap() {
  const container = $('#route-map');
  if (!container || typeof L === 'undefined') return;

  // Build one entry per route stop (repeats included) — skip stops with no coords
  const stops = trip.route
    .map((stop, routeIdx) => {
      const place = trip.places[stop.key];
      return (place?.lat && place?.lng) ? { stop, place, routeIdx } : null;
    })
    .filter(Boolean);

  if (stops.length < 2) {
    container.innerHTML = '<p style="padding:24px;color:var(--ink-muted);text-align:center">Add place coordinates to see the route map</p>';
    return;
  }

  // Offset markers that share the same lat/lng (e.g. Hiroshima visited twice)
  // Group by rounded coords, then spread duplicates in a small circle (~1 km radius)
  const byCoord = {};
  stops.forEach(s => {
    const k = `${s.place.lat.toFixed(3)},${s.place.lng.toFixed(3)}`;
    (byCoord[k] ??= []).push(s);
  });
  Object.values(byCoord).forEach(group => {
    const R = 0.009; // ~1 km in degrees
    group.forEach((s, i) => {
      if (group.length === 1) {
        s.dLat = s.place.lat;
        s.dLng = s.place.lng;
      } else {
        const angle = (2 * Math.PI * i) / group.length - Math.PI / 2;
        s.dLat = s.place.lat + R * Math.cos(angle);
        s.dLng = s.place.lng + R * Math.sin(angle);
      }
    });
  });

  const lineCoords = stops.map(s => [s.dLat, s.dLng]);

  if (routeMap) routeMap.remove();
  routeMap = L.map(container, { scrollWheelZoom: false, zoomControl: true });

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(routeMap);

  const fitOpts = { padding: [30, 30] };
  const bounds  = L.latLngBounds(lineCoords);
  routeMap.fitBounds(bounds, fitOpts);

  // Reset-view control (top-right, below zoom buttons)
  const ResetControl = L.Control.extend({
    options: { position: 'topright' },
    onAdd() {
      const btn = L.DomUtil.create('button', 'map-reset-btn');
      btn.title = 'Fit full route to screen';
      btn.setAttribute('aria-label', 'Fit full route to screen');
      btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
      </svg><span>Fit</span>`;
      L.DomEvent.on(btn, 'click', e => { L.DomEvent.stopPropagation(e); routeMap.fitBounds(bounds, fitOpts); });
      return btn;
    },
  });
  new ResetControl().addTo(routeMap);

  // Route polyline connecting stops in order
  L.polyline(lineCoords, {
    color: '#1c183a',
    weight: 2,
    opacity: 0.45,
    dashArray: '7,5',
  }).addTo(routeMap);

  // Numbered markers — number from full route position so skipped stops
  // (missing coords) don't collapse the sequence.
  stops.forEach((s, i) => {
    const num    = s.routeIdx + 1;
    const nights = s.stop.nights || 0;
    const days   = getRouteSegmentDays(s.routeIdx).length;

    const icon = L.divIcon({
      className: '',
      html: `<div class="map-stop-pin" style="background:${s.place.color};border-color:${s.place.color}">${num}</div>`,
      iconSize:   [26, 26],
      iconAnchor: [13, 13],
      tooltipAnchor: [13, 0],
    });

    // Lower stop numbers sit on top when pins overlap (zIndexOffset is additive with lat-based z)
    const marker = L.marker([s.dLat, s.dLng], { icon, zIndexOffset: (trip.route.length - s.routeIdx) * 100 }).addTo(routeMap);

    marker.bindTooltip(
      `<div class="map-tip"><strong>${s.place.emoji} ${s.stop.city}</strong>`
      + `<span>${nights} night${nights !== 1 ? 's' : ''} · ${days} day${days !== 1 ? 's' : ''}</span></div>`,
      { direction: 'top', offset: [0, -10], opacity: 1 }
    );

    marker.on('click', () => filterByPlace(s.stop.key));
  });
}

// ===================================================================
//  RENDER: Places Section (was "City Navigation")
// ===================================================================

// ── Default day title ─────────────────────────────────────────────────────────

function defaultDayTitle(placeKey, localN) {
  if (placeKey === 'transit') return 'Departure Day';
  if (placeKey === 'home')    return 'Return Day';
  const place = trip.places[placeKey];
  const name  = place?.name || placeKey;
  return `${name} Day ${localN}`;
}

// ── Places section render ─────────────────────────────────────────────────────

function renderPlaces() {
  renderHero();
  const cityNav = $('#city-nav');
  if (!cityNav) return;
  renderPlacesNormal(cityNav);
  renderPlacesEditStrip();
}

function renderPlacesEditStrip() {
  const strip = $('#places-edit-strip');
  if (!strip) return;
  const nights = trip.days.filter(d => d.placeKey !== 'transit' && d.placeKey !== 'home').length;
  const places = new Set(
    trip.days.filter(d => d.placeKey !== 'transit' && d.placeKey !== 'home').map(d => d.placeKey)
  ).size;
  strip.innerHTML = `
    <span class="pes-summary">${nights} nights · ${places} place${places !== 1 ? 's' : ''}</span>
    <button class="btn btn-dark btn-sm" id="pes-edit-btn">✎ Edit Journey</button>
  `;
  strip.querySelector('#pes-edit-btn')?.addEventListener('click', openIEP);
}

function renderPlacesNormal(cityNav) {
  const cards = trip.route.map((stop, i) => {
    const place = trip.places[stop.key];
    if (!place) return '';

    const segDays  = getRouteSegmentDays(i);
    const dayCount = segDays.length;

    const hotels = [...new Set(segDays.filter(d => d.stay?.hotel).map(d => d.stay.hotel))];
    const hotelLine = hotels.length > 1
      ? `${hotels[0]} +${hotels.length - 1} more`
      : hotels.length === 1 ? hotels[0] : '';

    return `
      <button class="city-card" data-place="${stop.key}" data-idx="${i}" style="--city-color:${place.color}; --city-bg:${place.bg}">
        <div class="city-card-img">${place.img ? `<img src="${place.img}" alt="${stop.city}" loading="lazy">` : ''}</div>
        <div class="city-card-body">
          <div class="city-card-info">
            <h3>${place.emoji} ${stop.city}</h3>
            <span class="city-dates">${stop.dates}</span>
            ${dayCount ? `<span class="city-meta">${stop.nights}n · ${dayCount} day${dayCount > 1 ? 's' : ''}</span>` : ''}
            ${hotelLine ? `<span class="city-hotel">${escHtml(hotelLine)}</span>` : ''}
          </div>
          <a class="city-map-link" href="${mapsUrl(stop.city, stop.key)}" target="_blank" rel="noreferrer" title="Open in Google Maps" onclick="event.stopPropagation()">
            ${ICONS.mapPin}
          </a>
        </div>
      </button>`;
  }).join('');

  const addCard = `
    <button class="city-card city-card-add" id="add-place-btn">
      <div class="city-card-add-inner">${ICONS.plus}<span>Add Place</span></div>
    </button>`;

  cityNav.innerHTML = `<div class="city-cards-row">${cards}${addCard}</div>`;

  cityNav.querySelectorAll('.city-card[data-place]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (e.target.closest('.city-map-link')) return;
      filterByPlace(btn.dataset.place);
    });
  });

  const addBtn = $('#add-place-btn');
  if (addBtn) addBtn.addEventListener('click', () => { if (isEditMode()) openAddPlaceModal(); });
}

// ── Segment helpers ───────────────────────────────────────────────────────────

// Derive run-length encoded segments from trip.days (excludes transit/home bookends)
function deriveSegmentsFromDays() {
  const BOOKENDS = new Set(['transit', 'home']);
  const segs     = [];
  let cur        = null;

  trip.days.forEach(day => {
    if (BOOKENDS.has(day.placeKey)) return;
    if (!cur || cur.key !== day.placeKey) {
      cur = { segId: generateId(), key: day.placeKey, nights: 1 };
      segs.push(cur);
    } else {
      cur.nights++;
    }
  });
  return segs;
}

// The date you'd pass through a 0-night place: the day the next stay starts
function stopoverDate(i) {
  const stays = s => s.nights > 0;
  if (!iepSegments.slice(0, i).some(stays) || !iepSegments.slice(i + 1).some(stays)) return '';
  return iepComputeSegmentDates()[i].start;
}
const stopoverLabel = date =>
  `Stopover · ${parseDate(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

// Places added without dates have no days yet. List them with 0 nights, in route
// order, so they can be given some.
function withUndated(segs) {
  let at = 0;
  for (const r of trip.route) {
    const found = segs.findIndex((s, i) => i >= at && s.key === r.key);
    if (found >= 0) at = found + 1;
    else if (trip.places[r.key] && !segs.some(s => s.key === r.key)) {
      segs.splice(at++, 0, { segId: generateId(), key: r.key, nights: 0, undated: true });
    }
  }
  return segs;
}

// Rebuild trip.days and trip.route from iepSegments + iepDepartDate / iepReturnDate
function applyIEPChanges() {
  // 1. Bake userEdits into day objects, keyed by old consecutive run index
  const BOOKENDS = new Set(['transit', 'home']);

  // Capture bookend content
  const transitIdx  = trip.days.findIndex(d => d.placeKey === 'transit');
  const homeIdx     = trip.days.findIndex(d => d.placeKey === 'home');
  const transitData = transitIdx >= 0 ? {
    ...trip.days[transitIdx], schedule: getSchedule(transitIdx), wishlist: getWishlist(transitIdx),
  } : null;
  const homeData = homeIdx >= 0 ? {
    ...trip.days[homeIdx], schedule: getSchedule(homeIdx), wishlist: getWishlist(homeIdx),
  } : null;

  // Build content map for destination days: "{key}:{runIdx}:{localIdx}" → day
  const contentMap = {};
  let curKey = null, runIdx = -1, localIdx = 0;
  const runCounts = {};

  trip.days.forEach((day, i) => {
    if (BOOKENDS.has(day.placeKey)) return;
    if (day.placeKey !== curKey) {
      curKey   = day.placeKey;
      runIdx   = runCounts[curKey] || 0;
      runCounts[curKey] = runIdx + 1;
      localIdx = 0;
    }
    contentMap[`${curKey}:${runIdx}:${localIdx}`] = {
      ...day, schedule: getSchedule(i), wishlist: getWishlist(i),
    };
    localIdx++;
  });

  // 2. Build new days array
  const newDays  = [];
  let curDate    = new Date(iepDepartDate + 'T12:00:00');
  let dayNum     = 1;
  const newRuns  = {};

  // Departure bookend
  newDays.push({
    dayNum: 1, date: iepDepartDate, placeKey: 'transit',
    title:    defaultDayTitle('transit', 1),
    stay:     transitData?.stay     || null,
    schedule: transitData?.schedule || [],
    wishlist: transitData?.wishlist || [],
  });
  curDate.setDate(curDate.getDate() + 1);
  dayNum = 2;

  // Destination segments (cumulative per-place counter for correct "Tokyo Day 5" etc.)
  const placeLocalN = {};
  for (const seg of iepSegments) {
    const rIdx = newRuns[seg.key] || 0;
    newRuns[seg.key] = rIdx + 1;
    for (let li = 0; li < seg.nights; li++) {
      const existing = contentMap[`${seg.key}:${rIdx}:${li}`];
      placeLocalN[seg.key] = (placeLocalN[seg.key] || 0) + 1;
      newDays.push({
        dayNum, date: curDate.toISOString().slice(0, 10), placeKey: seg.key,
        title:    defaultDayTitle(seg.key, placeLocalN[seg.key]),
        stay:     existing?.stay     || null,
        schedule: existing?.schedule || [],
        wishlist: existing?.wishlist || [],
      });
      curDate.setDate(curDate.getDate() + 1);
      dayNum++;
    }
  }

  // Return bookend — use iepReturnDate directly
  newDays.push({
    dayNum, date: iepReturnDate, placeKey: 'home',
    title:    defaultDayTitle('home', 1),
    stay:     homeData?.stay     || null,
    schedule: homeData?.schedule || [],
    wishlist: homeData?.wishlist || [],
  });

  // 3. Rebuild route + update trip
  trip.days             = newDays;
  trip.route            = buildRouteFromDays(newDays);
  // Places with no nights stay where they sit in the order. Between two stays
  // they are stopovers on the travel day; anywhere else they have no date yet.
  iepSegments.forEach((seg, i) => {
    if (seg.nights) return;
    const before = iepSegments[i - 1];
    const at = before ? trip.route.map(r => r.key).lastIndexOf(before.key) + 1 : 0;
    const stopover = stopoverDate(i);
    trip.route.splice(at, 0, { key: seg.key, city: trip.places[seg.key].name, nights: 0,
      dates: stopover ? stopoverLabel(stopover) : 'No dates yet', ...(stopover && { stopover }) });
    // Plans made for that place move to its stopover day
    const day = stopover && newDays.find(d => d.date === stopover);
    if (!day) return;
    Object.entries(contentMap).filter(([k]) => k.startsWith(`${seg.key}:`)).forEach(([, old]) => {
      day.schedule = [...day.schedule, ...old.schedule.filter(x => !x.fromBookingId)];
      day.wishlist = [...day.wishlist, ...old.wishlist];
    });
  });
  trip.meta.startDate   = iepDepartDate;
  trip.meta.endDate     = iepReturnDate;
  trip.meta.duration    = newDays.length;

  // 4. Clear baked-in edits
  userEdits = {};
  saveEdits();
  saveTrip();
}

// Build trip.route entries from a days array (run-length encode, skip bookends)
function buildRouteFromDays(days) {
  const BOOKENDS = new Set(['transit', 'home']);
  const route    = [];
  let runKey     = null;
  let runStart   = null;

  days.forEach((day, i) => {
    const isBookend = BOOKENDS.has(day.placeKey);
    const isLast    = i === days.length - 1;
    const nextKey   = days[i + 1]?.placeKey;

    if (!isBookend) {
      if (!runKey) {
        runKey   = day.placeKey;
        runStart = new Date(day.date + 'T12:00:00');
      } else if (day.placeKey !== runKey) {
        // flush
        const endDate = new Date(day.date + 'T12:00:00');
        _pushRouteEntry(route, runKey, runStart, endDate);
        runKey   = day.placeKey;
        runStart = new Date(day.date + 'T12:00:00');
      }
    }

    // Flush when we hit a bookend or end of array
    if (runKey && (isBookend || isLast)) {
      const endDate = isLast && !isBookend
        ? (() => { const d = new Date(day.date + 'T12:00:00'); d.setDate(d.getDate() + 1); return d; })()
        : new Date(day.date + 'T12:00:00');
      _pushRouteEntry(route, runKey, runStart, endDate);
      runKey = null; runStart = null;
    }
  });

  return route;
}

function _pushRouteEntry(route, key, startDate, endDate) {
  const place  = trip.places[key];
  const nights = Math.round((endDate - startDate) / 86400000);
  const fmt    = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  route.push({
    key,
    city:   place?.name || key,
    dates:  `${fmt(startDate)}–${fmt(endDate)}`,
    nights,
  });
}

// ===================================================================
//  IEP — ITINERARY EDIT PANEL
// ===================================================================

function iepPoolNights() {
  return Math.round((parseDate(iepReturnDate) - parseDate(iepDepartDate)) / 86400000) - 1;
}

function iepAllocated() {
  return iepSegments.reduce((s, seg) => s + seg.nights, 0);
}

function iepGapNights() {
  return iepPoolNights() - iepAllocated();
}

function iepRebalance() {
  if (!iepSegments.length) return;
  const gap = iepGapNights();
  if (gap === 0) return;
  const last   = [...iepSegments].reverse().find(s => s.nights > 0);
  if (!last) return;
  last.nights  = Math.max(1, last.nights + gap);
}

// Returns array of {start, end (exclusive)} per segment, based on iepDepartDate
function iepComputeSegmentDates() {
  const dates  = [];
  const curDate = new Date(iepDepartDate + 'T12:00:00');
  curDate.setDate(curDate.getDate() + 1); // day after departure
  for (const seg of iepSegments) {
    const start = curDate.toISOString().slice(0, 10);
    curDate.setDate(curDate.getDate() + seg.nights);
    dates.push({ start, end: curDate.toISOString().slice(0, 10) });
  }
  return dates;
}

function openIEP() {
  if (!isEditMode()) return;
  iepSegments    = withUndated(deriveSegmentsFromDays());
  iepDepartDate  = trip.meta.startDate;
  iepReturnDate  = trip.meta.endDate;
  iepPendingDel  = null;
  iepDelStack    = [];
  iepAutoBalance = false;
  iepAddingPlace = false;
  iepOpen        = true;
  $('#iep-panel')?.classList.add('open');
  renderIEP();
}

function closeIEP() {
  iepOpen = false;
  $('#iep-panel')?.classList.remove('open');
}

function renderIEP() {
  renderIEPDatesStrip();
  renderIEPBody();
  renderIEPFooter();
}

function renderIEPDatesStrip() {
  const el = $('#iep-dates-strip');
  if (!el) return;

  // Destroy any existing flatpickr instances before replacing the DOM
  el.querySelector('#iep-depart-fp')?._flatpickr?.destroy();
  el.querySelector('#iep-return-fp')?._flatpickr?.destroy();

  const pool  = iepPoolNights();
  const alloc = iepAllocated();
  const gap   = pool - alloc;

  let statusClass, statusText;
  if (gap === 0) {
    statusClass = 'iep-status-ok';
    statusText  = `${alloc} of ${pool} nights · Balanced`;
  } else if (gap > 0) {
    statusClass = 'iep-status-warn';
    statusText  = `${alloc} of ${pool} nights · ${gap} unallocated`;
  } else {
    statusClass = 'iep-status-err';
    statusText  = `${alloc} of ${pool} nights · ${Math.abs(gap)} over`;
  }

  el.innerHTML = `
    <div class="iep-date-field">
      <span class="iep-date-label">Leave home</span>
      <input type="text" class="iep-date-input" id="iep-depart-fp" readonly>
    </div>
    <span class="iep-dates-sep">→</span>
    <div class="iep-date-field">
      <span class="iep-date-label">Return home</span>
      <input type="text" class="iep-date-input" id="iep-return-fp" readonly>
    </div>
    <div class="iep-status ${statusClass}"><span class="iep-status-dot"></span>${statusText}</div>
  `;

  if (typeof flatpickr !== 'undefined') {
    flatpickr('#iep-depart-fp', {
      defaultDate:    iepDepartDate,
      dateFormat:     'Y-m-d',
      altInput:       true,
      altFormat:      'M j',
      altInputClass:  'iep-date-input',
      disableMobile:  true,
      onChange(dates) {
        if (!dates[0]) return;
        const d = dates[0].toISOString().slice(0, 10);
        if (d >= iepReturnDate) return;
        iepDepartDate = d;
        if (iepAutoBalance) iepRebalance();
        renderIEP();
      },
    });
    flatpickr('#iep-return-fp', {
      defaultDate:    iepReturnDate,
      dateFormat:     'Y-m-d',
      altInput:       true,
      altFormat:      'M j',
      altInputClass:  'iep-date-input',
      disableMobile:  true,
      onChange(dates) {
        if (!dates[0]) return;
        const d = dates[0].toISOString().slice(0, 10);
        if (d <= iepDepartDate) return;
        iepReturnDate = d;
        if (iepAutoBalance) iepRebalance();
        renderIEP();
      },
    });
  }
}

function renderIEPBody() {
  const el = $('#iep-body');
  if (!el) return;

  const segDates = iepComputeSegmentDates();
  const gap      = iepGapNights();
  const fmt      = s => parseDate(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const fmtRange = (start, endExcl) => {
    const endIncl = new Date(parseDate(endExcl).getTime() - 86400000).toISOString().slice(0, 10);
    return start === endIncl ? fmt(start) : `${fmt(start)} – ${fmt(endIncl)}`;
  };

  let html = `
    <div class="iep-row iep-row-bookend">
      <span class="iep-row-icon">✈️</span>
      <span class="iep-row-name">Departure</span>
      <span class="iep-row-date">${fmt(iepDepartDate)}</span>
    </div>`;

  iepSegments.forEach((seg, i) => {
    const place   = trip.places[seg.key];
    if (!place) return;
    const isFirst   = i === 0;
    const isLast    = i === iepSegments.length - 1;
    const isPending = iepPendingDel === seg.segId;

    if (isPending) {
      const usedDays = trip.days.filter(d => d.placeKey === seg.key &&
        ((d.schedule?.length || 0) + (d.wishlist?.length || 0) > 0)).length;
      html += `
        <div class="iep-row iep-row-segment iep-row-pending" data-seg-id="${seg.segId}">
          <span class="iep-row-icon">${place.emoji}</span>
          <div class="iep-row-confirm">
            <span class="iep-confirm-msg">Remove ${escHtml(place.name)}?${usedDays > 0 ? ` ${usedDays} day${usedDays !== 1 ? 's' : ''} of activities will be lost.` : ''}</span>
            <div class="iep-confirm-btns">
              <button class="iep-confirm-remove" data-seg-id="${seg.segId}">Remove</button>
              <button class="iep-confirm-keep"   data-seg-id="${seg.segId}">Keep</button>
            </div>
          </div>
        </div>`;
    } else {
      html += `
        <div class="iep-row iep-row-segment" data-seg-id="${seg.segId}">
          <span class="iep-row-icon">${place.emoji}</span>
          <div class="iep-row-info">
            <span class="iep-row-name">${escHtml(place.name)}</span>
            <span class="iep-row-date">${seg.nights ? fmtRange(segDates[i].start, segDates[i].end)
              : stopoverDate(i) ? stopoverLabel(stopoverDate(i)) : 'No dates yet · tap +'}</span>
          </div>
          <div class="iep-row-stepper">
            <button class="iep-btn iep-minus" data-seg-id="${seg.segId}" ${seg.nights <= (seg.undated || (!isFirst && !isLast) ? 0 : 1) ? 'disabled' : ''}>−</button>
            <span class="iep-nights">${seg.nights}<span class="iep-nights-label">n</span></span>
            <button class="iep-btn iep-plus" data-seg-id="${seg.segId}">+</button>
          </div>
          <div class="iep-row-order">
            <button class="iep-btn iep-up"   data-seg-id="${seg.segId}" ${isFirst ? 'disabled' : ''}>↑</button>
            <button class="iep-btn iep-down" data-seg-id="${seg.segId}" ${isLast  ? 'disabled' : ''}>↓</button>
          </div>
          <button class="iep-btn iep-del" data-seg-id="${seg.segId}" title="Remove">×</button>
        </div>`;
    }
  });

  // Gap / overage indicator
  if (gap > 0) {
    const gapStart   = segDates.length > 0 ? segDates[segDates.length - 1].end : iepDepartDate;
    const gapEndIncl = new Date(parseDate(iepReturnDate).getTime() - 86400000).toISOString().slice(0, 10);
    const gapLabel   = gap === 1 ? fmt(gapStart) : `${fmt(gapStart)} – ${fmt(gapEndIncl)}`;
    html += `
      <div class="iep-row iep-row-gap">
        <span class="iep-gap-icon">░</span>
        <span class="iep-gap-label">${gap} unallocated night${gap !== 1 ? 's' : ''} · ${gapLabel}</span>
      </div>`;
  } else if (gap < 0) {
    html += `
      <div class="iep-row iep-row-over">
        <span class="iep-over-icon">⚠️</span>
        <span class="iep-over-label">${Math.abs(gap)} night${Math.abs(gap) !== 1 ? 's' : ''} over trip window</span>
      </div>`;
  }

  html += `
    <div class="iep-row iep-row-bookend">
      <span class="iep-row-icon">🏠</span>
      <span class="iep-row-name">Return</span>
      <span class="iep-row-date">${fmt(iepReturnDate)}</span>
    </div>
    <button class="iep-add-place" id="iep-add-place">${ICONS.plus} Add Place</button>`;

  el.innerHTML = html;

  // ── Event listeners ───────────────────────────────────
  el.querySelectorAll('.iep-minus').forEach(btn => btn.addEventListener('click', () => {
    const seg = iepSegments.find(s => s.segId === btn.dataset.segId);
    if (seg && seg.nights > 0) { seg.nights--; if (iepAutoBalance) iepRebalance(); renderIEP(); }
  }));

  el.querySelectorAll('.iep-plus').forEach(btn => btn.addEventListener('click', () => {
    const seg = iepSegments.find(s => s.segId === btn.dataset.segId);
    if (seg) { seg.nights++; if (iepAutoBalance) iepRebalance(); renderIEP(); }
  }));

  el.querySelectorAll('.iep-up').forEach(btn => btn.addEventListener('click', () => {
    iepPendingDel = null;
    const idx = iepSegments.findIndex(s => s.segId === btn.dataset.segId);
    if (idx > 0) {
      [iepSegments[idx - 1], iepSegments[idx]] = [iepSegments[idx], iepSegments[idx - 1]];
      renderIEP();
    }
  }));

  el.querySelectorAll('.iep-down').forEach(btn => btn.addEventListener('click', () => {
    iepPendingDel = null;
    const idx = iepSegments.findIndex(s => s.segId === btn.dataset.segId);
    if (idx < iepSegments.length - 1) {
      [iepSegments[idx], iepSegments[idx + 1]] = [iepSegments[idx + 1], iepSegments[idx]];
      renderIEP();
    }
  }));

  el.querySelectorAll('.iep-del').forEach(btn => btn.addEventListener('click', () => {
    iepPendingDel = iepPendingDel === btn.dataset.segId ? null : btn.dataset.segId;
    renderIEP();
  }));

  el.querySelectorAll('.iep-confirm-remove').forEach(btn => btn.addEventListener('click', () => {
    const segId = btn.dataset.segId;
    const idx   = iepSegments.findIndex(s => s.segId === segId);
    if (idx < 0) return;
    const removed = iepSegments[idx];
    const place   = trip.places[removed.key];
    iepDelStack.push({ seg: { ...removed }, index: idx });
    iepSegments.splice(idx, 1);
    iepPendingDel = null;
    if (iepAutoBalance && iepSegments.length) iepRebalance();
    renderIEP();
    showUndoToast(`Removed ${place?.name || removed.key}`, () => {
      const entry = iepDelStack.find(e => e.seg.segId === segId);
      if (!entry) return;
      iepDelStack.splice(iepDelStack.indexOf(entry), 1);
      iepSegments.splice(Math.min(entry.index, iepSegments.length), 0, entry.seg);
      renderIEP();
    });
  }));

  el.querySelectorAll('.iep-confirm-keep').forEach(btn => btn.addEventListener('click', () => {
    iepPendingDel = null;
    renderIEP();
  }));

  el.querySelector('#iep-add-place')?.addEventListener('click', () => {
    iepAddingPlace = true;
    openAddPlaceModal();
  });
}

function renderIEPFooter() {
  const el = $('#iep-footer');
  if (!el) return;

  const gap          = iepGapNights();
  const applyEnabled = gap === 0 || iepAutoBalance;

  el.innerHTML = `
    <label class="iep-autobalance">
      <input type="checkbox" id="iep-ab-toggle" ${iepAutoBalance ? 'checked' : ''}>
      <span>Auto-balance last place</span>
    </label>
    <div class="iep-footer-actions">
      <button class="btn btn-outline btn-sm" id="iep-cancel">Cancel</button>
      <button class="btn btn-primary btn-sm" id="iep-apply" ${!applyEnabled ? 'disabled' : ''}>Apply ▶</button>
    </div>
  `;

  el.querySelector('#iep-ab-toggle').addEventListener('change', e => {
    iepAutoBalance = e.target.checked;
    if (iepAutoBalance) iepRebalance();
    renderIEP();
  });

  el.querySelector('#iep-cancel').addEventListener('click', closeIEP);

  el.querySelector('#iep-apply').addEventListener('click', () => {
    if (!applyEnabled) return;
    applyIEPChanges();
    closeIEP();
    renderPlaces();
    renderRouteMap();
    renderFilterBar();
    renderDayList('all');
    renderBookings();
    showToast('Itinerary updated');
  });
}

// ===================================================================

function filterByPlace(placeKey) {
  $$('.filter-pill').forEach(p => p.classList.remove('active'));
  const pill = $(`.filter-pill[data-place="${placeKey}"]`);
  if (pill) pill.classList.add('active');

  // Always show all days — dim the ones that don't match so context is preserved
  renderDayList('all');
  applyDayDim(placeKey);

  // Scroll itinerary section into view, then nudge to first matching day
  const section = $('#itinerary');
  if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (placeKey !== 'all') {
    requestAnimationFrame(() => {
      const first = $(`#day-list .day-card[data-place="${placeKey}"]`);
      if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
}

// Dim every day card whose place doesn't match placeKey.
// Passing 'all' clears all dimming.
function applyDayDim(placeKey) {
  $$('#day-list .day-card').forEach(card => {
    if (placeKey === 'all') {
      card.classList.remove('day-dimmed');
    } else {
      card.classList.toggle('day-dimmed', card.dataset.place !== placeKey);
    }
  });
}

// ===================================================================
//  RENDER: Filter Bar (Place Pills + Today)
// ===================================================================

function renderFilterBar() {
  const bar = $('#filter-bar');
  if (!bar) return;

  // Unique places in route order
  const seen = new Set();
  const uniquePlaces = [];
  trip.route.forEach(r => {
    if (!seen.has(r.key)) {
      seen.add(r.key);
      uniquePlaces.push(r);
    }
  });

  const pills = uniquePlaces.map(r => {
    const place = trip.places[r.key];
    return `<button class="filter-pill" data-place="${r.key}" style="--pill-color:${place.color}; --pill-bg:${place.bg}">${place.emoji} ${r.city}</button>`;
  }).join('');

  bar.innerHTML = `
    <button class="filter-pill active" data-place="all">All</button>
    <button class="filter-pill filter-pill-today" data-place="today">${ICONS.calendar} Today</button>
    ${pills}
  `;

  bar.querySelectorAll('.filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      $$('.filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const placeKey = pill.dataset.place;

      if (placeKey === 'today') {
        renderDayList('all');
        applyDayDim('all');
        scrollToToday();
        updateFilterStatus('all');
      } else if (placeKey === 'all') {
        renderDayList('all');
        applyDayDim('all');
        updateFilterStatus('all');
      } else {
        filterByPlace(placeKey);
        updateFilterStatus(placeKey);
      }
    });
  });
}

function updateFilterStatus(filter) {
  let status = $('#filter-status');
  if (!status) {
    status = document.createElement('div');
    status.id = 'filter-status';
    status.className = 'filter-status';
    const bar = $('#filter-bar');
    if (bar) bar.after(status);
    else return;
  }

  if (filter === 'all') {
    status.style.display = 'none';
    return;
  }

  const place = trip.places[filter];
  const count = trip.days.filter(d => d.placeKey === filter).length;
  status.textContent = `Showing ${count} day${count !== 1 ? 's' : ''} in ${place?.name || filter}`;
  status.style.display = '';
}

// ===================================================================
//  RENDER: Day List (compact cards that open panel)
// ===================================================================

function renderDayList(filter = 'all') {
  const dayList = $('#day-list');
  if (!dayList) return;

  dayList.innerHTML = trip.days.map((day, idx) => {
    const d = parseDate(day.date);
    const place = trip.places[day.placeKey] || trip.places.transit;

    const schedule = getSchedule(idx);
    const wishlist = getWishlist(idx);
    const totalCount = schedule.length + wishlist.length;

    // Stay: explicit day data takes priority, fall back to booking lookup
    const stayBooking = getStayBookingForDate(day.date);  // always look up
    const hotelName = day.stay?.hotel || stayBooking?.title || 'In transit';

    const hotelTag = (hotelName && hotelName !== 'In transit')
      ? `<span class="day-hotel-tag">🏨 ${hotelName}</span>` : '';
    const stopTag = trip.route.filter(r => r.stopover === day.date).map(r =>
      `<span class="day-travel-badge">📍 Stopover: ${escHtml(r.city)}</span>`).join('');
    const travelTag = travelForDay(day).map(t =>
      `<span class="day-travel-badge">${ITEM_TYPES[t.mode]?.icon || '🚀'} ${t.summary}</span>`).join('');

    return `
      <article class="day-card" data-idx="${idx}" data-place="${day.placeKey}" style="--city-color:${place.color}; --city-bg:${place.bg}">
        <div class="day-rail">
          <span class="day-weekday">${fmtWkday.format(d).toUpperCase()}</span>
          <span class="day-num">${fmtDay.format(d)}</span>
          <span class="day-month">${fmtMonth.format(d)}</span>
        </div>
        <div class="day-content">
          <div class="day-row1">
            <h3 class="day-title">${day.title}</h3>
            <span class="place-pill" style="background:${place.bg}; color:${place.color}">${place.emoji ? place.emoji + ' ' : ''}${place.name}</span>
          </div>
          <div class="day-row2">
            ${travelTag}${stopTag}${hotelTag}
          </div>
          ${day.aiSummary
            ? `<p class="day-ai-summary">${day.aiSummary}</p>`
            : `<p class="day-ai-summary day-ai-pending">${totalCount} item${totalCount !== 1 ? 's' : ''} scheduled</p>`}
        </div>
      </article>`;
  }).join('');

  // Clicking a card opens the panel
  dayList.querySelectorAll('.day-card').forEach(card => {
    card.addEventListener('click', () => {
      const idx = parseInt(card.dataset.idx);
      openDayPanel(idx);
    });
  });

  highlightToday();

  // Re-apply active dim after re-render
  const activePill = $('.filter-pill.active');
  const activeKey = activePill?.dataset?.place;
  if (activeKey && activeKey !== 'all' && activeKey !== 'today') applyDayDim(activeKey);
}

// ===================================================================
//  BOOKING ↔ ITINERARY CROSS-REFERENCE
// ===================================================================

// Returns the hotel booking covering a given date (checkIn <= date < checkOut)
function getStayBookingForDate(dateStr) {
  if (!trip.bookings) return null;
  return trip.bookings.find(b => {
    if (b.category !== 'hotel' || !b.checkIn || !b.checkOut) return false;
    return b.checkIn <= dateStr && dateStr < b.checkOut;
  }) || null;
}

// Every flight/rail event on a given date, in departure order (connections give
// several). Each is { booking, leg, event } where:
//   leg:   'outbound' | 'inbound' | 'transit'
//   event: 'depart' | 'arrive'
function getTravelBookingsForDate(dateStr) {
  const found = [];
  const add = (booking, leg, event, time) => found.push({ booking, leg, event, time: time || '' });
  for (const b of trip.bookings || []) {
    if (b.category === 'flight') {
      for (const leg of ['outbound', 'inbound']) {
        const l = b[leg] || {};
        if (l.departDate === dateStr) add(b, leg, 'depart', l.departTime);
        // Arrival is listed only if it lands on a different day
        else if (l.arriveDate === dateStr) add(b, leg, 'arrive', l.arriveTime);
      }
    }
    if (b.category === 'rail' && b.transitDate === dateStr) add(b, 'transit', 'depart', b.transitTime);
  }
  // Hide the new-trip form's placeholder flight once a real one is on that day
  const isStub = ({ booking: b, leg, time }) =>
    b.category === 'flight' && !time && !b.confirmation && !b[leg]?.flight;
  const real = found.some(e => e.booking.category === 'flight' && !isStub(e));
  return found.filter(e => !(real && isStub(e))).sort((x, y) => x.time.localeCompare(y.time));
}

// The day's travel: explicit day.travel takes priority, else the bookings
function travelForDay(day) {
  if (day.travel) return [{ ...day.travel, fromBooking: false }];
  return getTravelBookingsForDate(day.date)
    .map(e => ({ ...bookingToTravelShape(e), fromBooking: true }));
}

const viaText = j => j?.segments?.length > 1
  ? `via ${j.segments.slice(1).map(l => l.departAirport).join(', ')}` : '';

const segmentText = l => [
  l.flight, `${l.departAirport} → ${l.arriveAirport}`,
  [fmtTime12(l.departTime), fmtTime12(l.arriveTime)].filter(Boolean).join(' – '),
].filter(Boolean).join(' · ');

// Convert a travel entry { booking, leg, event } into the shape the panel expects
function bookingToTravelShape(entry) {
  if (!entry) return null;
  const { booking: b, leg, event } = entry;

  if (b.category === 'flight') {
    const l = leg === 'inbound' ? (b.inbound || {}) : (b.outbound || {});
    if (event === 'arrive') {
      const arr = l.arriveTime ? ` · ${fmtTime12(l.arriveTime)}` : '';
      return {
        mode:         'flight',
        summary:      `Arrive ${l.arriveAirport || '?'}${arr}`,
        details:      `${b.title}${l.flight ? ' · ' + l.flight : ''} from ${l.departAirport || '?'}`,
        confirmation: b.confirmation || '',
        url:          b.url || '',
      };
    }
    // depart
    const dep = l.departTime ? ` · ${fmtTime12(l.departTime)}` : '';
    return {
      mode:         'flight',
      summary:      `${l.departAirport || '?'} → ${l.arriveAirport || '?'}${dep}${viaText(l) ? ' · ' + viaText(l) : ''}`,
      details:      `${b.title}${l.flight && !l.segments ? ' · ' + l.flight : ''}`,
      segments:     (l.segments || []).map(segmentText),
      confirmation: b.confirmation || '',
      url:          b.url || '',
    };
  }

  if (b.category === 'rail') {
    const dep = b.transitTime ? ` · ${fmtTime12(b.transitTime)}` : '';
    return {
      mode:         'train',
      summary:      `${b.transitFrom || '?'} → ${b.transitTo || '?'}${dep}`,
      details:      b.title,
      confirmation: b.confirmation || '',
      url:          b.url || '',
    };
  }

  return null;
}

// ===================================================================
//  DAY PANEL (Slide-in from right)
// ===================================================================

let currentPanelDay = null;

function openDayPanel(dayIdx) {
  currentPanelDay = dayIdx;
  const panel = $('#day-panel');
  if (!panel) return;

  const day = trip.days[dayIdx];
  const place = trip.places[day.placeKey] || trip.places.transit;
  const d = parseDate(day.date);

  const schedule = getSchedule(dayIdx);
  const wishlist = getWishlist(dayIdx);

  // Sort schedule into Morning → Afternoon → Evening buckets,
  // then within each bucket by specific time (timed items first).
  // A specific time determines the bucket: <12:00 = Morning, 12-17 = Afternoon, ≥17 = Evening.
  const timeToBucket = t => {
    const h = parseInt((t || '').split(':')[0], 10);
    if (isNaN(h)) return null;
    if (h < 12) return 0;
    if (h < 17) return 1;
    return 2;
  };
  const ampmBucket = { AM: 0, PM: 1, EVE: 2 };
  const getBucket = item =>
    item.time ? timeToBucket(item.time) : (ampmBucket[(item.ampm || 'AM').toUpperCase()] ?? 0);

  const sortedSchedule = [...schedule].sort((a, b) => {
    const bktDiff = getBucket(a) - getBucket(b);
    if (bktDiff !== 0) return bktDiff;
    // Same bucket: specific-time items first, then sort by time string
    if (a.time && b.time) return a.time.localeCompare(b.time);
    if (a.time)  return -1;
    if (b.time)  return  1;
    return 0;
  });

  // Header
  panel.querySelector('.day-panel-date').textContent = `${fmtDate.format(d)} · Day ${day.dayNum}`;
  panel.querySelector('.day-panel-title-text').textContent = day.title;
  panel.querySelector('.day-panel-title-text').style.color = place.color;

  // City pill
  const pillEl = panel.querySelector('.day-panel-place');
  pillEl.textContent = `${place.emoji} ${place.name}`;
  pillEl.style.background = place.bg;
  pillEl.style.color = place.color;

  // Stay badge — explicit day.stay takes priority, fall back to booking lookup
  const stayEl      = panel.querySelector('.panel-stay');
  // Always look up live booking so ALL nights get current url/neighborhood/address.
  // day.stay is only used for name/room/conf overrides (manual edits).
  const stayBooking = getStayBookingForDate(day.date);
  const stayData = (() => {
    if (!day.stay && !stayBooking) return null;
    const bk   = stayBooking || {};
    const ds   = day.stay    || {};
    const hotel        = ds.hotel        || bk.title        || '';
    const room         = ds.room         || (bk.notes || '').split('\n')[0].trim() || '';
    const confirmation = ds.confirmation || bk.confirmation  || '';
    return {
      hotel, room, confirmation,
      url:          bk.url          || '',  // always live booking — never stale day.stay.url
      neighborhood: bk.neighborhood || '',
      address:      bk.address      || '',
      fromBooking:  !!stayBooking,
    };
  })();

  if (stayData) {
    const neighborhood = stayData.neighborhood || detectNeighborhood(stayData.hotel || '');
    // Always include hotel name so Google Maps finds the business, not just a street
    const mapQuery = stayData.address
      ? `${stayData.hotel}, ${stayData.address}`
      : withRegion(stayData.hotel, trip.days[dayIdx]?.placeKey);
    const mapLink = `<a href="https://www.google.com/maps/search/${encodeURIComponent(mapQuery)}" target="_blank" rel="noreferrer" class="stay-map-link" title="Open in Google Maps">${ICONS.mapPin}</a>`;
    // Only show the booking-site link when the URL is clearly for this hotel
    // (don't show stale links that might have been carried over from another property)
    const bookingLink = stayData.url
      ? `<a href="${escHtml(stayData.url)}" target="_blank" rel="noreferrer" class="stay-link" title="Hotel website">${ICONS.arrow}</a>`
      : '';
    stayEl.innerHTML = `
      <div class="stay-badge${stayData.fromBooking ? ' stay-badge-linked' : ''}">
        <span class="stay-icon">🏨</span>
        <div class="stay-info">
          <strong>${escHtml(stayData.hotel)}</strong>${neighborhood ? `<span class="stay-neighborhood"> · ${escHtml(neighborhood)}</span>` : ''}
          ${stayData.room         ? `<span>${escHtml(stayData.room)}</span>` : ''}
          ${stayData.confirmation ? `<span class="stay-conf">Conf: ${escHtml(stayData.confirmation)}</span>` : ''}
        </div>
        ${mapLink}${bookingLink}
      </div>`;
    stayEl.style.display = '';
  } else {
    stayEl.style.display = 'none';
  }

  // Travel section
  const travelEl = panel.querySelector('.panel-travel');
  const travel   = travelForDay(day);

  if (travel.length) {
    travelEl.innerHTML = `<h4 class="panel-label">Travel</h4>` + travel.map(t => `
      <div class="travel-card${t.fromBooking ? ' travel-card-linked' : ''}">
        <span class="travel-icon">${ITEM_TYPES[t.mode]?.icon || '🚀'}</span>
        <div class="travel-info">
          <strong>${escHtml(t.summary)}</strong>
          <span>${escHtml(t.details)}</span>
          ${(t.segments || []).map(x => `<span>${escHtml(x)}</span>`).join('')}
          ${t.confirmation ? `<span class="travel-conf">Conf: ${escHtml(t.confirmation)}</span>` : ''}
        </div>
        ${t.url ? `<a href="${escHtml(t.url)}" target="_blank" rel="noreferrer" class="travel-link">${ICONS.arrow}</a>` : ''}
      </div>`).join('');
    travelEl.style.display = '';
  } else {
    travelEl.style.display = 'none';
  }

  // Logistics section — pending to-dos for this day's place
  const logisticsEl = panel.querySelector('.panel-logistics');
  const dayTodos = todosForDay(dayIdx);
  if (dayTodos.length > 0) {
    logisticsEl.innerHTML = `
      <h4 class="panel-label">To Book</h4>
      <div class="logistics-list">
        ${dayTodos.map(b => {
          const idx = trip.bookings.indexOf(b);
          const icon = TODO_TYPE_ICONS[b.bookingType] || '📋';
          const today2 = todayInTrip();
          const overdue = b.bookByDate && b.bookByDate < today2;
          return `
            <div class="logistics-chip${overdue ? ' logistics-overdue' : ''}">
              <span class="logistics-icon">${icon}</span>
              <span class="logistics-title">${escHtml(b.title)}</span>
              ${b.bookByDate ? `<span class="logistics-due${overdue ? ' logistics-due-overdue' : ''}">${overdue ? '⚠️ ' : ''}${fmtBookingDate(b.bookByDate)}</span>` : ''}
              <button class="logistics-jump" onclick="scrollToTodo(${idx})" title="View in Bookings">→</button>
            </div>`;
        }).join('')}
      </div>`;
    logisticsEl.style.display = '';
  } else {
    logisticsEl.style.display = 'none';
  }

  // Schedule section
  const schedEl = panel.querySelector('.panel-schedule');
  if (sortedSchedule.length > 0) {
    schedEl.innerHTML = `
      <h4 class="panel-label">Schedule</h4>
      <div class="panel-timeline">
        ${sortedSchedule.map(item => renderPanelItem(item, dayIdx, true)).join('')}
      </div>`;
    schedEl.style.display = '';
  } else {
    schedEl.innerHTML = `
      <h4 class="panel-label">Schedule</h4>
      <p class="panel-empty">No scheduled items yet</p>`;
    schedEl.style.display = '';
  }

  // Wishlist section
  const wlEl = panel.querySelector('.panel-wishlist');
  wlEl.innerHTML = `
    <h4 class="panel-label">Wishlist</h4>
    ${wishlist.length > 0
      ? `<div class="panel-wl-list">${wishlist.map(item => renderPanelItem(item, dayIdx, false)).join('')}</div>`
      : '<p class="panel-empty">No wishlist items</p>'
    }
    <button class="panel-add-btn" data-section="add" data-idx="${dayIdx}">
      ${ICONS.plus} Add
    </button>`;

  // Attach panel event handlers
  attachPanelHandlers(dayIdx);

  // Show panel
  panel.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Day navigation
  panel.querySelector('.day-panel-prev').onclick = () => {
    if (dayIdx > 0) openDayPanel(dayIdx - 1);
  };
  panel.querySelector('.day-panel-next').onclick = () => {
    if (dayIdx < trip.days.length - 1) openDayPanel(dayIdx + 1);
  };
  panel.querySelector('.day-panel-prev').style.visibility = dayIdx > 0 ? '' : 'hidden';
  panel.querySelector('.day-panel-next').style.visibility = dayIdx < trip.days.length - 1 ? '' : 'hidden';
}

function closeDayPanel() {
  const panel = $('#day-panel');
  if (panel) {
    panel.classList.remove('open');
    document.body.style.overflow = '';
  }
  currentPanelDay = null;
}

function renderPanelItem(item, dayIdx, isSchedule) {
  const typeInfo = ITEM_TYPES[item.type] || ITEM_TYPES.attraction;
  const statusClass = item.status === 'confirmed' ? 'pi-confirmed' : item.status === 'tentative' ? 'pi-tentative' : '';

  const timeDisplay = item.time
    ? `<span class="pi-time">${to12h(item.time)}</span>`
    : item.ampm
      ? `<span class="pi-time pi-ampm">${ampmLabel(item.ampm)}</span>`
      : '';

  const mapBtn = !['flight', 'buffer', 'hotel'].includes(item.type)
    ? `<a href="${mapsUrl(item.title, trip.days[dayIdx]?.placeKey)}" target="_blank" rel="noreferrer" class="pi-map" title="Open in Maps" onclick="event.stopPropagation()">${ICONS.mapPin}</a>`
    : '';

  const urlLink = item.url
    ? `<a href="${item.url}" target="_blank" rel="noreferrer" class="pi-ext-link" onclick="event.stopPropagation()">${ICONS.arrow}</a>`
    : '';

  // ── Hotel check-in / check-out: lean variant backed by trip.bookings ────────
  if (item.fromBookingId) {
    const bookingIdx = trip.bookings.findIndex(b => b.id === item.fromBookingId);
    const editBtn = isEditMode() && bookingIdx >= 0
      ? `<button class="pi-edit-linked btn btn-sm btn-ghost" data-idx="${bookingIdx}"
           title="Edit booking" onclick="openBookingEditor(${bookingIdx});event.stopPropagation()">✎</button>`
      : '';
    return `
      <div class="panel-item pi-confirmed pi-linked" data-id="${item.id}" data-idx="${dayIdx}" data-schedule="true">
        <div class="pi-main">
          <span class="pi-icon" style="--type-color:${typeInfo.color}">${typeInfo.icon}</span>
          <div class="pi-body">
            ${timeDisplay}
            <span class="pi-title">${item.title}</span>
            ${item.confirmation ? `<span class="pi-conf">Conf: ${item.confirmation}</span>` : ''}
          </div>
          <div class="pi-actions">
            ${urlLink}
            ${editBtn}
          </div>
        </div>
        ${isEditMode() ? `
        <div class="pi-detail" style="display:none">
          <div class="pi-detail-row">
            <label>Time</label>
            <input type="time" class="pi-time-input" value="${item.time || ''}" data-id="${item.id}"
              autocomplete="off">
          </div>
          <div class="pi-detail-actions">
            <button class="pi-save-time btn btn-sm btn-primary" data-id="${item.id}" data-idx="${dayIdx}">Save time</button>
          </div>
        </div>` : ''}
      </div>`;
  }

  // ── Standard schedule / wishlist item ────────────────────────────────────
  return `
    <div class="panel-item ${statusClass}" data-id="${item.id}" data-idx="${dayIdx}" data-schedule="${isSchedule}">
      <div class="pi-main">
        <span class="pi-icon" style="--type-color:${typeInfo.color}">${typeInfo.icon}</span>
        <div class="pi-body">
          ${timeDisplay}
          <span class="pi-title">${item.title}</span>
          ${item.notes ? `<span class="pi-notes">${item.notes}</span>` : ''}
          ${item.confirmation ? `<span class="pi-conf">Conf: ${item.confirmation}</span>` : ''}
        </div>
        <div class="pi-actions">
          ${mapBtn}
          ${urlLink}
        </div>
      </div>
      <div class="pi-detail" style="display:none">
        <div class="pi-detail-row">
          <label>Name</label>
          <input type="text" class="pi-name-input" value="${escHtml(item.title)}" data-id="${item.id}"
            autocomplete="off" placeholder="Activity name">
        </div>
        <div class="pi-detail-row">
          <label>Time</label>
          <input type="time" class="pi-time-input" value="${item.time || ''}" data-id="${item.id}"
            autocomplete="off" title="Specific time — clears the period selector">
        </div>
        <div class="pi-detail-row">
          <label>Period</label>
          <select class="pi-ampm-select" data-id="${item.id}" title="Rough period — leave blank if specific time is set">
            <option value="" ${item.time || !item.ampm ? 'selected' : ''}>— select —</option>
            <option value="AM"  ${!item.time && item.ampm === 'AM'  ? 'selected' : ''}>Morning</option>
            <option value="PM"  ${!item.time && item.ampm === 'PM'  ? 'selected' : ''}>Afternoon</option>
            <option value="EVE" ${!item.time && item.ampm === 'EVE' ? 'selected' : ''}>Evening</option>
          </select>
        </div>
        <div class="pi-detail-row">
          <label>Move to Day</label>
          <select class="pi-move-day" data-id="${item.id}">
            ${trip.days.map((d, i) => {
              const currentPlace = trip.days[dayIdx].placeKey;
              const isSamePlace = d.placeKey === currentPlace;
              const isTransit = d.placeKey === 'transit' || d.placeKey === 'home';
              const prefix = i === dayIdx ? '● ' : isSamePlace ? '' : isTransit ? '⚠ ' : '⚠ ';
              return `<option value="${i}" ${i === dayIdx ? 'selected' : ''} data-same="${isSamePlace}" data-transit="${isTransit}">${prefix}Day ${d.dayNum} — ${trip.places[d.placeKey]?.name || d.placeKey} — ${d.title}</option>`;
            }).join('')}
          </select>
        </div>
        <div class="pi-detail-actions">
          ${isSchedule
            ? `<button class="pi-save-time btn btn-sm btn-primary" data-id="${item.id}" data-idx="${dayIdx}">Save</button>
               <button class="pi-demote btn btn-sm btn-outline" data-id="${item.id}" data-idx="${dayIdx}">→ Wishlist</button>`
            : `<button class="pi-promote btn btn-sm btn-primary" data-id="${item.id}" data-idx="${dayIdx}">→ Schedule</button>`
          }
          <button class="pi-delete btn btn-sm btn-ghost" data-id="${item.id}" data-idx="${dayIdx}" data-schedule="${isSchedule}">
            ${ICONS.trash}
          </button>
        </div>
      </div>
    </div>`;
}

function attachPanelHandlers(dayIdx) {
  const panel = $('#day-panel');

  // Expand/collapse items (edit mode only)
  panel.querySelectorAll('.pi-main').forEach(main => {
    main.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      if (!isEditMode()) return;
      const item = main.closest('.panel-item');
      const detail = item.querySelector('.pi-detail');
      const isOpen = detail.style.display !== 'none';
      // Close all others
      panel.querySelectorAll('.pi-detail').forEach(d => d.style.display = 'none');
      panel.querySelectorAll('.panel-item').forEach(i => i.classList.remove('expanded'));
      if (!isOpen) {
        detail.style.display = '';
        item.classList.add('expanded');
      }
    });
  });

  // Delete buttons
  panel.querySelectorAll('.pi-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!isEditMode()) return;
      const itemId = btn.dataset.id;
      const idx = parseInt(btn.dataset.idx);
      const isSchedule = btn.dataset.schedule === 'true';

      if (isSchedule) {
        // Save for undo
        const items = getSchedule(idx);
        const item = items.find(i => i.id === itemId);
        deleteScheduleItem(idx, itemId);
        showUndoToast('Item deleted', () => {
          if (item) addScheduleItem(idx, item);
          openDayPanel(idx);
        });
      } else {
        const items = getWishlist(idx);
        const item = items.find(i => i.id === itemId);
        deleteWishlistItem(idx, itemId);
        showUndoToast('Item deleted', () => {
          if (item) addWishlistItem(idx, item);
          openDayPanel(idx);
        });
      }
      openDayPanel(idx);
      renderDayList(getActiveFilter());
    });
  });

  // Save time/period changes on a schedule item
  panel.querySelectorAll('.pi-save-time').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!isEditMode()) return;
      const itemId = btn.dataset.id;
      const idx    = parseInt(btn.dataset.idx);
      const panelItem  = btn.closest('.panel-item');
      const timeInput  = panelItem.querySelector('.pi-time-input');
      const ampmSelect = panelItem.querySelector('.pi-ampm-select');
      const time  = timeInput?.value  || null;
      const ampm  = (!time && ampmSelect?.value) ? ampmSelect.value : null;

      // Hotel check-in/out: save time back to the underlying booking
      const booking = trip.bookings.find(b => b.id === itemId &&
        b.category === 'activity' && (b.checkType === 'in' || b.checkType === 'out'));
      if (booking) {
        booking.activityTime = time || booking.activityTime;
        saveTrip();
        openDayPanel(idx);
        showToast('Time saved');
        return;
      }

      const items = getSchedule(idx);
      const item  = items.find(i => i.id === itemId);
      if (!item) return;

      const nameInput = panelItem.querySelector('.pi-name-input');
      const newName = nameInput?.value?.trim();
      if (newName) item.title = newName;
      item.time = time;
      item.ampm = ampm;
      saveEdits();
      openDayPanel(idx);
      renderDayList(getActiveFilter());
      showToast('Saved');
      generateDaySummary(idx);
    });
  });

  // When a specific time is typed, clear the period select (they conflict)
  panel.querySelectorAll('.pi-time-input').forEach(input => {
    input.addEventListener('change', () => {
      const ampmSelect = input.closest('.pi-detail').querySelector('.pi-ampm-select');
      if (input.value && ampmSelect) ampmSelect.value = '';
    });
  });
  // When a period is chosen, clear the specific time
  panel.querySelectorAll('.pi-ampm-select').forEach(sel => {
    sel.addEventListener('change', () => {
      const timeInput = sel.closest('.pi-detail').querySelector('.pi-time-input');
      if (sel.value && timeInput) timeInput.value = '';
    });
  });

  // Promote (wishlist → schedule) — requires time OR period selection
  panel.querySelectorAll('.pi-promote').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!isEditMode()) return;
      const itemId = btn.dataset.id;
      const idx = parseInt(btn.dataset.idx);
      const item = btn.closest('.panel-item');
      const timeInput  = item.querySelector('.pi-time-input');
      const ampmSelect = item.querySelector('.pi-ampm-select');
      const time = timeInput?.value  || null;
      const ampm = ampmSelect?.value || null;

      // Require at least one of: specific time or period
      if (!time && !ampm) {
        let msg = item.querySelector('.pi-time-required');
        if (!msg) {
          msg = document.createElement('p');
          msg.className = 'pi-time-required';
          item.querySelector('.pi-detail-actions').insertAdjacentElement('beforebegin', msg);
        }
        msg.textContent = 'Set a time or pick Morning / Afternoon / Evening first.';
        timeInput?.focus();
        return;
      }
      item.querySelector('.pi-time-required')?.remove();

      // Capture original wishlist item for undo
      const wlItems = getWishlist(idx);
      const origItem = wlItems.find(i => i.id === itemId);

      promoteToSchedule(idx, itemId, time, ampm);
      openDayPanel(idx);
      renderDayList(getActiveFilter());

      showUndoToast('Moved to schedule', () => {
        // Undo: find the promoted item in schedule (by title) and move back
        const schedItems = getSchedule(idx);
        const promoted = schedItems.find(i => i.title === origItem?.title);
        if (promoted) deleteScheduleItem(idx, promoted.id);
        if (origItem) addWishlistItem(idx, { ...origItem });
        saveEdits();
        openDayPanel(idx);
        renderDayList(getActiveFilter());
      });
    });
  });

  // Demote (schedule → wishlist)
  panel.querySelectorAll('.pi-demote').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!isEditMode()) return;
      const itemId = btn.dataset.id;
      const idx = parseInt(btn.dataset.idx);

      // Capture original schedule item for undo
      const schedItems = getSchedule(idx);
      const origItem = schedItems.find(i => i.id === itemId);

      demoteToWishlist(idx, itemId);
      openDayPanel(idx);
      renderDayList(getActiveFilter());

      showUndoToast('Moved to wishlist', () => {
        // Undo: find demoted item in wishlist and move back to schedule
        const wlItems = getWishlist(idx);
        const demoted = wlItems.find(i => i.title === origItem?.title);
        if (demoted) deleteWishlistItem(idx, demoted.id);
        if (origItem) addScheduleItem(idx, { ...origItem });
        saveEdits();
        openDayPanel(idx);
        renderDayList(getActiveFilter());
      });
    });
  });

  // Move to different day (with cross-place confirmation + undo)
  panel.querySelectorAll('.pi-move-day').forEach(select => {
    select.addEventListener('change', () => {
      if (!isEditMode()) return;
      const itemId = select.dataset.id;
      const toDayIdx = parseInt(select.value);
      const panelItem = select.closest('.panel-item');
      const isSchedule = panelItem.dataset.schedule === 'true';
      if (toDayIdx === dayIdx) return;

      const currentPlace = trip.days[dayIdx].placeKey;
      const targetPlace = trip.days[toDayIdx].placeKey;
      const isSamePlace = targetPlace === currentPlace;
      const isTransit = targetPlace === 'transit' || targetPlace === 'home';

      const doMove = () => {
        // Capture item before moving (for undo)
        const sourceItems = isSchedule ? getSchedule(dayIdx) : getWishlist(dayIdx);
        const itemData = sourceItems.find(i => i.id === itemId);

        moveItemToDay(dayIdx, toDayIdx, itemId, isSchedule);

        showUndoToast(`Moved to Day ${trip.days[toDayIdx].dayNum}`, () => {
          // Undo: move it back
          // The item now has a new ID in the target day — find it by title
          const targetItems = isSchedule ? getSchedule(toDayIdx) : getWishlist(toDayIdx);
          const movedItem = targetItems.find(i => i.title === itemData.title);
          if (movedItem) {
            if (isSchedule) {
              deleteScheduleItem(toDayIdx, movedItem.id);
              addScheduleItem(dayIdx, { ...itemData });
            } else {
              deleteWishlistItem(toDayIdx, movedItem.id);
              addWishlistItem(dayIdx, { ...itemData });
            }
            saveEdits();
          }
          openDayPanel(dayIdx);
          renderDayList(getActiveFilter());
        });

        openDayPanel(dayIdx);
        renderDayList(getActiveFilter());
      };

      if (!isSamePlace) {
        const targetName = trip.places[targetPlace]?.name || targetPlace;
        const warning = isTransit
          ? `Day ${trip.days[toDayIdx].dayNum} is a transit day. Move activity there anyway?`
          : `Day ${trip.days[toDayIdx].dayNum} is in ${targetName} (different from current place). Move anyway?`;
        if (!confirm(warning)) {
          // Reset dropdown
          select.value = dayIdx;
          return;
        }
      }

      doMove();
    });
  });

  // Time input changes — just store the value, don't auto-promote
  // Promotion only happens via the explicit "Move to Schedule" button

  // Add buttons
  panel.querySelectorAll('.panel-add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const section = btn.dataset.section;
      showPanelAddForm(dayIdx, section, btn);
    });
  });
}

function showPanelAddForm(dayIdx, section, afterEl) {
  if (!isEditMode()) return; // guard — shouldn't be reachable in readonly, but belt+suspenders
  // Remove any existing form
  const existing = $('#panel-add-form');
  if (existing) existing.remove();

  const typeOptions = Object.entries(ITEM_TYPES).map(([k, v]) =>
    `<option value="${k}">${v.icon} ${v.label}</option>`
  ).join('');

  const form = document.createElement('form');
  form.id = 'panel-add-form';
  form.className = 'panel-add-form';
  form.innerHTML = `
    <div class="paf-toggle-row">
      <button type="button" class="paf-toggle active" data-target="schedule">Schedule</button>
      <button type="button" class="paf-toggle" data-target="wishlist">Wishlist</button>
    </div>
    <input type="hidden" name="section" value="schedule">
    <div class="paf-row">
      <select name="activity-type" class="paf-type">${typeOptions}</select>
      <input type="time" name="activity-time" class="paf-time" autocomplete="off">
    </div>
    <input type="text" name="activity-label" class="paf-title" placeholder="Activity name…" required autofocus
      autocomplete="off" autocorrect="off" autocapitalize="sentences" spellcheck="false">
    <input type="text" name="activity-notes" class="paf-notes" placeholder="Notes (optional)"
      autocomplete="off" autocorrect="off" autocapitalize="sentences">
    <div class="paf-actions">
      <button type="submit" class="btn btn-primary btn-sm">Add</button>
      <button type="button" class="btn btn-outline btn-sm paf-cancel">Cancel</button>
    </div>`;

  afterEl.after(form);
  form.querySelector('.paf-title').focus();

  // Toggle Schedule / Wishlist
  const toggleBtns = form.querySelectorAll('.paf-toggle');
  const sectionInput = form.querySelector('[name="section"]');
  const timeInput = form.querySelector('.paf-time');
  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      toggleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      sectionInput.value = btn.dataset.target;
      // Show/hide time input based on section
      timeInput.style.display = btn.dataset.target === 'schedule' ? '' : 'none';
    });
  });

  form.querySelector('.paf-cancel').addEventListener('click', () => form.remove());

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    // Field names were prefixed with 'activity-' in v44 to suppress iOS AutoFill
    const title = (fd.get('activity-label') || '').toString().trim();
    if (!title) return;
    const targetSection = fd.get('section');

    const item = {
      id: generateId(),
      type: fd.get('activity-type') || 'attraction',
      title,
      notes: (fd.get('activity-notes') || '').toString().trim(),
      status: targetSection === 'schedule' ? 'tentative' : 'wishlist',
    };

    if (targetSection === 'schedule') {
      const rawTime = (fd.get('activity-time') || '').toString();
      item.time = rawTime || null;
      item.ampm = item.time ? null : 'AM';
      addScheduleItem(dayIdx, item);
    } else {
      item.time = null;
      item.ampm = null;
      addWishlistItem(dayIdx, item);
    }

    form.remove();
    openDayPanel(dayIdx);
    renderDayList(getActiveFilter());
    showToast('Activity added');
  });
}

function getActiveFilter() {
  const active = $('.filter-pill.active');
  return active ? active.dataset.place : 'all';
}

// ===================================================================
//  ADD PLACE MODAL
// ===================================================================

function openAddPlaceModal() {
  const modal = $('#add-place-modal');
  if (!modal) return;
  _apmNights   = 1;
  _apmEmoji    = '📍';
  _apmSelected = null;
  _apmImgUrl   = null;
  _showApmStep('search');
  modal.classList.add('open');
  setTimeout(() => $('#apm-search-input')?.focus(), 80);
}

function closeAddPlaceModal() {
  $('#add-place-modal')?.classList.remove('open');
}

// ─── Add Place Modal state ────────────────────────────────────────────────────
let _apmNights   = 1;
let _apmEmoji    = '📍';
let _apmSelected = null;
let _apmImgUrl   = null;
let _nominatimTimer = null;

const APM_EMOJIS = ['📍','🏙️','🏘️','🏡','🏝️','⛰️','🗻','🌲','🌳','🌸','🏖️','🌊','⛩️','🛕','🏯','🏛️','🎋','🗾','🌺','🏔️'];

function placeTypeEmoji(osmValue, osmKey) {
  // Primary lookup on osm_value (the specific type), fallback on osm_key (the category)
  const map = {
    // settlement types
    city:'🏙️', administrative:'🏙️', town:'🏙️', municipality:'🏙️', locality:'🏘️',
    suburb:'🏘️', village:'🏡', hamlet:'🏡', neighbourhood:'🏘️', quarter:'🏘️',
    // geographic features
    island:'🏝️', islet:'🏝️', peninsula:'🗾',
    mountain_pass:'⛰️', peak:'⛰️', ridge:'⛰️', volcano:'🌋',
    park:'🌳', national_park:'🌲', forest:'🌲', wood:'🌲', nature_reserve:'🌿',
    beach:'🏖️', bay:'🌊', lake:'🏞️', river:'🌊', water:'🌊', waterfall:'💧',
    // landmarks & tourism
    shrine:'⛩️', temple:'🛕', castle:'🏯', museum:'🏛️', attraction:'🎡',
    artwork:'🎨', viewpoint:'👁️', theme_park:'🎢', zoo:'🦁', aquarium:'🐠',
    // transport
    station:'🚅', railway:'🚅', airport:'✈️', ferry_terminal:'⛴️',
    // admin
    district:'🏙️', county:'🏙️', state:'📍', country:'📍',
    // Photon osm_key fallbacks
    place:'📍', tourism:'🎡', natural:'🌿', leisure:'🎡', amenity:'📍',
    railway:'🚅', aeroway:'✈️',
  };
  return map[osmValue] || map[osmKey] || '📍';
}

function pickUnusedColor() {
  const palette = ['#1e3a5f','#4d7c0f','#c53d2d','#b8860b','#0d6e6e','#7c3aed','#db2777','#0369a1','#854d0e','#166534'];
  const used = new Set(Object.values(trip.places).map(p => p.color));
  return palette.find(c => !used.has(c)) || palette[Math.floor(Math.random() * palette.length)];
}

async function searchNominatim(q) {
  // Use Photon (photon.komoot.io) — OSM data, free, no API key, and crucially it sends
  // Access-Control-Allow-Origin: * so browsers can actually receive the response.
  // nominatim.openstreetmap.org does NOT send CORS headers, so every browser fetch
  // silently returns nothing even though curl / the website work fine.
  try {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&lang=en`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return [];
    const data = await res.json();
    // Filter out streets and boundaries — users want places, not roads
    return (data.features || []).filter(f => {
      const k = f.properties?.osm_key;
      return k !== 'highway' && k !== 'boundary' && f.properties?.type !== 'street';
    });
  } catch { return []; }
}

async function fetchWikiThumbnail(name, country) {
  // A shared name (Córdoba) gives a list page with no picture, so retry with the country
  for (const title of [name, country && `${name}, ${country}`].filter(Boolean)) {
    try {
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
        { signal: AbortSignal.timeout(3000) }
      );
      if (!res.ok) continue;
      const data = await res.json();
      if (data.thumbnail?.source) return data.thumbnail.source;
    } catch { /* picture is optional */ }
  }
  return null;
}

function parseNominatimResult(r) {
  // r is a Photon GeoJSON Feature
  // geometry.coordinates = [lng, lat]  ← longitude comes FIRST in GeoJSON
  const p    = r.properties || {};
  const name = (p.name || p.locality || p.city || 'Unknown').trim();

  // Build a readable region string, avoiding duplicating the name itself
  const cityPart  = (p.city && p.city !== name) ? p.city : null;
  const statePart = (p.state || '').replace(/ Prefecture$/, '').replace(/ (Ken|To|Do|Fu)$/, '');
  const region    = [cityPart, statePart].filter(Boolean).join(', ');

  const [lng, lat] = r.geometry?.coordinates || [0, 0];

  return {
    name,
    region,
    lat,
    lng,
    emoji: placeTypeEmoji(p.osm_value, p.osm_key),
    country: p.country || '',
  };
}

function _showApmStep(step) {
  const s = $('#apm-step-search');
  const c = $('#apm-step-confirm');
  if (s) s.style.display = step === 'search'  ? '' : 'none';
  if (c) c.style.display = step === 'confirm' ? '' : 'none';
  if (step === 'search') {
    const inp = $('#apm-search-input');
    if (inp) { inp.value = ''; }
    const res = $('#apm-results');
    if (res) res.innerHTML = '';
  }
}

function _updateApmNightsDisplay() {
  const el = $('#apm-nights-val');
  if (el) el.textContent = _apmNights;
  const minus = $('#apm-nights-minus');
  if (minus) minus.disabled = _apmNights <= 1;
}

function initAddPlaceModal() {
  const modal = $('#add-place-modal');
  if (!modal) return;

  // Close
  $('#apm-close-btn')?.addEventListener('click', closeAddPlaceModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeAddPlaceModal(); });

  // Search input with debounced Nominatim
  const searchInput = $('#apm-search-input');
  const resultsEl   = $('#apm-results');
  if (searchInput && resultsEl) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim();
      clearTimeout(_nominatimTimer);
      resultsEl.innerHTML = '';
      if (q.length < 2) return;
      _nominatimTimer = setTimeout(async () => {
        const raw = await searchNominatim(q);
        resultsEl.innerHTML = '';
        if (!raw.length) {
          const li = document.createElement('li');
          li.className = 'apm-result-item';
          li.style.cssText = 'cursor:default;color:var(--ink-muted)';
          li.textContent = 'No results — try a different spelling';
          resultsEl.appendChild(li);
          return;
        }
        raw.forEach(r => {
          const p = parseNominatimResult(r);
          const li = document.createElement('li');
          li.className = 'apm-result-item';
          li.setAttribute('role', 'option');
          li.innerHTML = `
            <span class="apm-result-emoji">${p.emoji}</span>
            <div>
              <div class="apm-result-name">${escHtml(p.name)}</div>
              <div class="apm-result-region">${escHtml(p.region)}</div>
            </div>`;
          li.addEventListener('click', () => _apmSelectResult(p));
          resultsEl.appendChild(li);
        });
      }, 400);
    });
  }

  // Nights stepper
  $('#apm-nights-minus')?.addEventListener('click', () => {
    if (_apmNights > 1) { _apmNights--; _updateApmNightsDisplay(); }
  });
  $('#apm-nights-plus')?.addEventListener('click', () => {
    _apmNights++;
    _updateApmNightsDisplay();
  });

  // Back to search
  $('#apm-back-btn')?.addEventListener('click', () => _showApmStep('search'));

  // Emoji button → toggle picker
  $('#apm-emoji-btn')?.addEventListener('click', e => {
    e.stopPropagation();
    const picker = $('#apm-emoji-picker');
    if (picker) picker.style.display = picker.style.display === 'none' ? 'grid' : 'none';
  });

  // Build emoji picker options
  const picker = $('#apm-emoji-picker');
  if (picker) {
    APM_EMOJIS.forEach(em => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'apm-emoji-opt';
      btn.textContent = em;
      btn.addEventListener('click', e => {
        e.stopPropagation();
        _apmEmoji = em;
        const emojiBtn = $('#apm-emoji-btn');
        if (emojiBtn) emojiBtn.textContent = em;
        picker.style.display = 'none';
      });
      picker.appendChild(btn);
    });
  }

  // Close emoji picker on outside click
  document.addEventListener('click', e => {
    if (!e.target.closest('.apm-emoji-wrap')) {
      const p = $('#apm-emoji-picker');
      if (p) p.style.display = 'none';
    }
  });

  // Confirm
  $('#apm-confirm-btn')?.addEventListener('click', _apmConfirm);
}

async function _apmSelectResult(p) {
  _apmSelected = p;
  _apmEmoji    = p.emoji;
  _apmNights   = 1;
  _apmImgUrl   = null;

  // Show confirm step immediately with what we know
  const emojiBtn  = $('#apm-emoji-btn');
  const nameEl    = $('#apm-preview-name');
  const regionEl  = $('#apm-preview-region');
  const imgEl     = $('#apm-preview-img');
  if (emojiBtn)  emojiBtn.textContent  = p.emoji;
  if (nameEl)    nameEl.textContent    = p.name;
  if (regionEl)  regionEl.textContent  = p.region;
  if (imgEl)     imgEl.style.display   = 'none';
  _updateApmNightsDisplay();
  _showApmStep('confirm');

  // Async: try Wikipedia thumbnail
  const thumb = await fetchWikiThumbnail(p.name, p.country);
  if (thumb && imgEl) {
    _apmImgUrl = thumb;
    imgEl.src = thumb;
    imgEl.style.display = '';
  }
}

function _apmConfirm() {
  if (!_apmSelected) return;

  const p = _apmSelected;

  // ── Duplicate guard: one place entity per name, always ───────────────────
  // If a place with the same name already exists, silently reuse its key and
  // freshen its coordinates / image. Creating a second entry is never correct.
  const existingEntry = Object.entries(trip.places).find(
    ([, v]) => v.name.trim().toLowerCase() === p.name.trim().toLowerCase()
  );

  if (existingEntry) {
    const [existingKey, existingPlace] = existingEntry;
    existingPlace.lat   = p.lat;
    existingPlace.lng   = p.lng;
    existingPlace.emoji = _apmEmoji;
    if (p.country) existingPlace.country = p.country;
    if (_apmImgUrl) existingPlace.img = _apmImgUrl;
    closeAddPlaceModal();
    if (iepAddingPlace) {
      iepAddingPlace = false;
      saveTrip();
      iepSegments.push({ segId: generateId(), key: existingKey, nights: _apmNights });
      if (iepAutoBalance) iepRebalance();
      renderIEP();
    } else {
      if (!trip.route.some(r => r.key === existingKey)) trip.route.push({ city: p.name, dates: 'No dates yet', nights: 0, key: existingKey });
      saveTrip();
      renderPlaces(); renderRouteMap(); renderFilterBar(); openIEP();
    }
    showToast(`${p.name} added`);
    return;
  }

  // New place — create a fresh entry
  const raw   = p.name.toLowerCase().replace(/[^a-z0-9]/g, '');
  let   key   = raw || 'place';
  // Guard against an unlikely key collision with a differently-named place
  if (trip.places[key]) key = key + '_' + Date.now().toString(36);

  trip.places[key] = {
    name:  p.name,
    color: pickUnusedColor(),
    bg:    '#f5f0e8',
    emoji: _apmEmoji,
    img:   _apmImgUrl || '',
    country: p.country || '',
    lat:   p.lat,
    lng:   p.lng,
  };

  closeAddPlaceModal();

  if (iepAddingPlace) {
    iepAddingPlace = false;
    saveTrip();
    iepSegments.push({ segId: generateId(), key, nights: _apmNights });
    if (iepAutoBalance) iepRebalance();
    renderIEP();
    showToast(`${p.name} added`);
  } else {
    trip.route.push({ city: p.name, dates: 'No dates yet', nights: 0, key });
    saveTrip();
    renderPlaces(); renderRouteMap(); renderFilterBar(); openIEP();
    showToast(`${p.name} added. Set its nights here.`);
  }
}

// ===================================================================
//  DELETE PLACE
// ===================================================================

function deletePlaceConfirm(placeKey) {
  const place = trip.places[placeKey];
  if (!place) return;
  const dayCount = trip.days.filter(d => d.placeKey === placeKey).length;
  const msg = dayCount > 0
    ? `Remove ${place.name} and its ${dayCount} day${dayCount > 1 ? 's' : ''} from your trip? This cannot be undone.`
    : `Remove ${place.name} from your trip? This cannot be undone.`;

  if (!confirm(msg)) return;

  // Remove days
  trip.days = trip.days.filter(d => d.placeKey !== placeKey);
  // Renumber
  trip.days.forEach((d, i) => d.dayNum = i + 1);
  // Remove from route
  trip.route = trip.route.filter(r => r.key !== placeKey);
  // Remove place
  delete trip.places[placeKey];

  saveTrip();
  renderPlaces();
  renderRouteMap();
  renderFilterBar();
  renderDayList('all');
  showToast(`${place.name} removed`);
}

// ===================================================================
//  RENDER: Bookings
// ===================================================================

let bookingFilter = 'all';
let bookingPlaceFilter = 'all';
let _todoCollapsed = localStorage.getItem('raahi_todo_collapsed') !== '0';

function calcNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return null;
  const a = new Date(checkIn + 'T00:00:00');
  const b = new Date(checkOut + 'T00:00:00');
  const n = Math.round((b - a) / 86400000);
  return n > 0 ? n : null;
}

function fmtBookingDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function fmtTime12(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 || 12;
  return `${hh}:${m.toString().padStart(2, '0')} ${ampm}`;
}

function getBookingSortDate(b) {
  if (b.category === 'todo')     return b.bookByDate || '0001'; // todos float to top when unsorted
  if (b.category === 'hotel')    return b.checkIn || '9999';
  if (b.category === 'flight')   return b.outbound?.departDate || '9999';
  if (b.category === 'rail')     return b.transitDate || b.legs?.[0]?.date || '9999';
  if (b.category === 'activity') return b.activityDate || '9999';
  return '9999';
}

// ── Todo helpers ──────────────────────────────────────────────────────────────
const TODO_TYPE_ICONS = {
  transport: '🚆', hotel: '🏨', experience: '🎌', document: '📄', other: '📋',
};
const TODO_TYPE_LABELS = {
  transport: 'Transport', hotel: 'Hotel', experience: 'Experience',
  document: 'Document', other: 'Other',
};

function todosForDay(dayIdx) {
  const day = trip.days[dayIdx];
  if (!day) return [];
  return trip.bookings.filter(b => {
    if (b.category !== 'todo' || b.completed) return false;
    // Primary: match by activity date (when the thing actually happens)
    if (b.activityDate && b.activityDate === day.date) return true;
    // Fallback: match by place key (for todos without a specific date)
    if (!b.activityDate && b.colorKey && b.colorKey === day.placeKey) return true;
    return false;
  });
}

function sortBookings() {
  trip.bookings.sort((a, b) => getBookingSortDate(a).localeCompare(getBookingSortDate(b)));
}

function renderBookingBody(b) {
  if (b.category === 'hotel') {
    const nights = calcNights(b.checkIn, b.checkOut);
    const nightsLabel = nights ? `${nights} night${nights > 1 ? 's' : ''}` : '';
    const firstNoteLine = (b.notes || '').split('\n')[0];
    const mapQuery = b.address
      ? `${b.title}, ${b.address}`
      : withRegion(b.title, b.colorKey);
    const mapLink = `<a href="https://www.google.com/maps/search/${encodeURIComponent(mapQuery)}" target="_blank" rel="noreferrer" class="booking-map-link">📍 Map</a>`;
    return `
      <dl class="booking-dl">
        <dt>Dates</dt><dd>${fmtBookingDate(b.checkIn)} → ${fmtBookingDate(b.checkOut)}${nightsLabel ? ` <span class="booking-nights">(${nightsLabel})</span>` : ''}</dd>
        ${b.neighborhood ? `<dt>Area</dt><dd>${escHtml(b.neighborhood)}</dd>` : ''}
        ${b.address      ? `<dt>Address</dt><dd>${escHtml(b.address)} ${mapLink}</dd>` : `<dt>Map</dt><dd>${mapLink}</dd>`}
        ${b.confirmation ? `<dt>Confirmation</dt><dd class="booking-mono">${escHtml(b.confirmation)}</dd>` : ''}
        ${b.cost ? `<dt>Cost</dt><dd>${escHtml(b.cost)}</dd>` : ''}
        ${firstNoteLine ? `<dt>Room</dt><dd>${escHtml(firstNoteLine)}</dd>` : ''}
      </dl>`;
  }

  if (b.category === 'activity') {
    const time = b.activityTime ? ` · ${fmtTime12(b.activityTime)}` : '';
    const mapQuery = b.address
      ? `${b.title}, ${b.address}`
      : withRegion(b.title, b.colorKey);
    const mapLink = `<a href="https://www.google.com/maps/search/${encodeURIComponent(mapQuery)}" target="_blank" rel="noreferrer" class="booking-map-link">📍 Map</a>`;
    return `
      <dl class="booking-dl">
        ${b.activityDate ? `<dt>Date</dt><dd>${fmtBookingDate(b.activityDate)}${time}</dd>` : ''}
        ${b.address ? `<dt>Address</dt><dd>${escHtml(b.address)} ${mapLink}</dd>` : `<dt>Map</dt><dd>${mapLink}</dd>`}
        ${b.confirmation ? `<dt>Confirmation</dt><dd class="booking-mono">${escHtml(b.confirmation)}</dd>` : ''}
        ${b.cost ? `<dt>Cost</dt><dd>${escHtml(b.cost)}</dd>` : ''}
        ${b.notes ? `<dt>Notes</dt><dd>${escHtml(b.notes)}</dd>` : ''}
      </dl>`;
  }

  if (b.category === 'flight') {
    const renderLeg = (leg, label) => {
      if (!leg || !leg.departAirport) return '';
      return `
        <div class="booking-flight-leg">
          <span class="booking-flight-label">${label}</span>
          <span class="booking-flight-route">${leg.departAirport} → ${leg.arriveAirport}</span>
          <span class="booking-flight-detail">${[
            viaText(leg),
            leg.segments ? '' : leg.flight,
            fmtBookingDate(leg.departDate),
            [fmtTime12(leg.departTime), fmtTime12(leg.arriveTime)].filter(Boolean).join(' – '),
          ].filter(Boolean).join(' · ')}${leg.arriveDate && leg.arriveDate !== leg.departDate ? ' (+1)' : ''}</span>
          ${(leg.segments || []).map(x => `<span class="booking-flight-segment">${escHtml(segmentText(x))}</span>`).join('')}
        </div>`;
    };
    return `
      <div class="booking-flights">
        ${renderLeg(b.outbound, b.inbound?.departAirport ? 'Outbound' : 'Flight')}
        ${renderLeg(b.inbound, 'Return')}
      </div>
      <dl class="booking-dl">
        ${b.confirmation ? `<dt>Confirmation</dt><dd class="booking-mono">${escHtml(b.confirmation)}</dd>` : ''}
        ${b.cost ? `<dt>Cost</dt><dd>${escHtml(b.cost)}</dd>` : ''}
        ${b.notes ? `<dt>Notes</dt><dd>${escHtml(b.notes)}</dd>` : ''}
      </dl>`;
  }

  if (b.category === 'rail') {
    const route = (b.transitFrom && b.transitTo)
      ? `${escHtml(b.transitFrom)} → ${escHtml(b.transitTo)}`
      : (b.legs?.[0]?.route ? escHtml(b.legs[0].route) : '');
    const date = b.transitDate || b.legs?.[0]?.date || '';
    const time = b.transitTime ? ` · ${fmtTime12(b.transitTime)}` : '';
    return `
      <dl class="booking-dl">
        ${route ? `<dt>Route</dt><dd>${route}</dd>` : ''}
        ${date ? `<dt>Date</dt><dd>${fmtBookingDate(date)}${time}</dd>` : ''}
        ${b.confirmation ? `<dt>Confirmation</dt><dd class="booking-mono">${escHtml(b.confirmation)}</dd>` : ''}
        ${b.cost ? `<dt>Cost</dt><dd>${escHtml(b.cost)}</dd>` : ''}
      </dl>`;
  }

  return `<dl class="booking-dl">
    ${b.confirmation ? `<dt>Confirmation</dt><dd class="booking-mono">${escHtml(b.confirmation)}</dd>` : ''}
    ${b.cost ? `<dt>Cost</dt><dd>${escHtml(b.cost)}</dd>` : ''}
    ${b.notes ? `<dt>Notes</dt><dd>${escHtml(b.notes)}</dd>` : ''}
  </dl>`;
}

function bookingMetaLine(b) {
  const conf = b.confirmation ? ` · #${b.confirmation}` : '';
  if (b.category === 'hotel') {
    const nights = calcNights(b.checkIn, b.checkOut);
    const n = nights ? ` · ${nights} night${nights > 1 ? 's' : ''}` : '';
    const from = b.checkIn ? new Date(b.checkIn + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
    const to = b.checkOut ? new Date(b.checkOut + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
    const dates = from && to ? `${from} → ${to}${n}` : (from || '');
    return dates + conf;
  }
  if (b.category === 'flight') {
    const ob = b.outbound;
    if (!ob?.departAirport) return '';
    const date = ob.departDate ? new Date(ob.departDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
    const time = ob.departTime ? ` · ${fmtTime12(ob.departTime)}` : '';
    const ib = b.inbound;
    const back = ib?.departAirport && ib.departDate
      ? ` · Return ${ib.departAirport} → ${ib.arriveAirport} · ${new Date(ib.departDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
      : '';
    return `${ob.departAirport} → ${ob.arriveAirport}${date ? ' · ' + date : ''}${time}${back}${conf}`;
  }
  if (b.category === 'rail') {
    const from = b.transitFrom || '';
    const to = b.transitTo || '';
    const date = b.transitDate ? new Date(b.transitDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
    const time = b.transitTime ? ` · ${fmtTime12(b.transitTime)}` : '';
    const route = from && to ? `${from} → ${to}` : (from || to || '');
    return `${route}${date ? ' · ' + date : ''}${time}${conf}`;
  }
  if (b.category === 'activity') {
    const date = b.activityDate ? new Date(b.activityDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
    const time = b.activityTime ? ` · ${fmtTime12(b.activityTime)}` : '';
    return `${date}${time}${conf}`;
  }
  return '';
}

function bookingVendorLabel(b) {
  if (b.category === 'hotel')    return 'Hotel site';
  if (b.category === 'flight')   return 'Airline';
  if (b.category === 'rail')     return 'Rail / Bus';
  if (b.category === 'activity') return 'Tickets';
  return 'Website';
}

function renderBookingFilters() {
  const bar = $('#booking-filters');
  if (!bar) return;

  const pendingTodoCount = trip.bookings.filter(b => b.category === 'todo' && !b.completed).length;
  const cats = [
    { key: 'all',      label: 'All' },
    { key: 'hotel',    label: 'Hotels' },
    { key: 'flight',   label: 'Flights' },
    { key: 'rail',     label: 'Rail' },
    { key: 'activity', label: 'Activities' },
    { key: 'todo',     label: pendingTodoCount > 0 ? `To Book (${pendingTodoCount})` : 'To Book' },
  ];

  // Place dropdown — only show if 2+ places have bookings (exclude autoGenerated)
  const usedPlaceKeys = [...new Set(trip.bookings.filter(b => !b.autoGenerated).map(b => b.colorKey).filter(Boolean))];
  const places = usedPlaceKeys.map(k => ({ key: k, place: trip.places[k] })).filter(({ place }) => place);

  const placeDropdown = places.length > 1 ? `
    <select class="bf-place-select" id="bf-place-select">
      <option value="all">All places</option>
      ${places.map(({ key, place }) =>
        `<option value="${key}"${bookingPlaceFilter === key ? ' selected' : ''}>${place.emoji || ''} ${place.name}</option>`
      ).join('')}
    </select>` : '';

  bar.innerHTML = `
    <div class="bf-filter-bar">
      ${cats.map(c => `<button class="filter-pill${bookingFilter === c.key ? ' active' : ''}" data-bfilter="${c.key}"${c.key === 'all' ? ' data-place="all"' : ''}>${c.label}</button>`).join('')}
      ${placeDropdown}
    </div>`;

  bar.querySelectorAll('[data-bfilter]').forEach(btn => {
    btn.addEventListener('click', () => { bookingFilter = btn.dataset.bfilter; renderBookingFilters(); renderBookings(); });
  });
  const sel = bar.querySelector('#bf-place-select');
  if (sel) sel.addEventListener('change', () => { bookingPlaceFilter = sel.value; renderBookings(); });
}

// Returns array of {a, b} pairs where two hotel bookings overlap in dates.
// Hotel nights are [checkIn, checkOut), i.e. checking out = no longer there.
function detectHotelConflicts() {
  const hotels = trip.bookings
    .map((b, i) => ({ ...b, _idx: i }))
    .filter(b => b.category === 'hotel' && b.checkIn && b.checkOut);

  const conflicts = [];
  for (let i = 0; i < hotels.length; i++) {
    for (let j = i + 1; j < hotels.length; j++) {
      const a = hotels[i], b = hotels[j];
      // Overlap when a starts before b ends AND b starts before a ends
      if (a.checkIn < b.checkOut && b.checkIn < a.checkOut) {
        conflicts.push({ a, b });
      }
    }
  }
  return conflicts;
}

function renderBookingConflictBanner() {
  const existing = $('#booking-conflict-banner');
  if (existing) existing.remove();

  const conflicts = detectHotelConflicts();

  // Update sticky-nav Bookings link badge
  const navLink = document.querySelector('.snav-link[data-section="bookings"]');
  if (navLink) {
    let badge = navLink.querySelector('.conflict-badge');
    if (conflicts.length) {
      if (!badge) { badge = document.createElement('span'); badge.className = 'conflict-badge'; navLink.appendChild(badge); }
      badge.textContent = conflicts.length;
    } else if (badge) {
      badge.remove();
    }
  }

  if (!conflicts.length) return;

  const grid = $('#booking-grid');
  if (!grid) return;

  const rows = conflicts.map(({ a, b }) => {
    const fmt = d => d ? new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '?';
    return `<div class="bcb-row">
      <span class="bcb-hotel">${escHtml(a.title)}</span>
      <span class="bcb-dates">${fmt(a.checkIn)}–${fmt(a.checkOut)}</span>
      <span class="bcb-vs">overlaps</span>
      <span class="bcb-hotel">${escHtml(b.title)}</span>
      <span class="bcb-dates">${fmt(b.checkIn)}–${fmt(b.checkOut)}</span>
    </div>`;
  }).join('');

  // Collect unique city names across all conflicts for the compact mobile header
  const conflictCities = [...new Set(
    conflicts.flatMap(({ a, b }) => [
      trip.places[a.colorKey]?.name,
      trip.places[b.colorKey]?.name,
    ].filter(Boolean))
  )];
  const cityLabel = conflictCities.length ? ` in ${conflictCities.join(', ')}` : '';

  const banner = document.createElement('div');
  banner.id = 'booking-conflict-banner';
  banner.className = 'booking-conflict-banner';
  banner.innerHTML = `
    <div class="bcb-header">
      <span class="bcb-icon">⚠️</span>
      <strong>${conflicts.length} overlapping hotel booking${conflicts.length > 1 ? 's' : ''}${cityLabel}</strong>
      <span class="bcb-hint">— you have two hotels booked for the same night(s)</span>
    </div>
    <div class="bcb-list">${rows}</div>`;
  grid.insertAdjacentElement('beforebegin', banner);
}

function renderBookings() {
  const container = $('#booking-grid');
  if (!container) return;

  sortBookings();
  renderBookingConflictBanner();
  renderTodos();

  // Todos are rendered separately above; exclude them from the confirmed grid.
  // Also exclude autoGenerated dependent activities (check-in/out etc.) — those
  // live in the day panel Schedule section, not the bookings list.
  let filtered = trip.bookings.filter(b => b.category !== 'todo' && !b.autoGenerated);
  if (bookingFilter === 'todo') { container.innerHTML = ''; return; }
  if (bookingFilter !== 'all') filtered = filtered.filter(b => b.category === bookingFilter);
  if (bookingPlaceFilter !== 'all') filtered = filtered.filter(b => b.colorKey === bookingPlaceFilter);

  if (filtered.length === 0) {
    container.innerHTML = `<div class="booking-empty">No bookings match this filter.</div>`;
    return;
  }

  const rows = filtered.map(b => {
    const idx = trip.bookings.indexOf(b);
    const place = trip.places[b.colorKey] || trip.places.transit || { name: 'Trip', color: '#78716c', bg: '#f5f0e8', emoji: '' };
    const icon = ICONS[b.icon] || ICONS.hotel;
    const catLabel = { flight:'Flight', rail:'Rail', hotel:'Hotel', activity:'Activity' }[b.category] || 'Booking';
    const meta = bookingMetaLine(b);
    const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(withRegion(b.title, b.colorKey))}`;
    const vendorLabel = bookingVendorLabel(b);

    return `
      <div class="bm-row" data-idx="${idx}" title="Click to edit">
        <div class="bm-icon">${icon}</div>
        <div class="bm-info">
          <div class="bm-badges">
            <span class="place-pill" style="background:${place.bg || '#f5f0e8'};color:${place.color}">${place.emoji ? place.emoji + ' ' : ''}${escHtml(place.name)}</span>
            <span class="bm-cat">${catLabel}</span>
          </div>
          <div class="bm-title">${escHtml(b.title)}</div>
          ${meta ? `<div class="bm-meta">${meta}</div>` : ''}
        </div>
        <div class="bm-actions">
          <a href="${mapsUrl}" target="_blank" rel="noreferrer" class="bm-icon-link bm-link-map" title="Map" onclick="event.stopPropagation()">${ICONS.map}</a>
          ${b.url ? `<a href="${escHtml(b.url)}" target="_blank" rel="noreferrer" class="bm-icon-link bm-link-vendor" title="${vendorLabel}" onclick="event.stopPropagation()">${ICONS.arrow}</a>` : ''}
          <div class="bm-chevron">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </div>
        </div>
      </div>`;
  });

  container.innerHTML = rows.join('');

  // Click row → open editor (edit mode only; not on icon links)
  container.querySelectorAll('.bm-row').forEach(row => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('.bm-icon-link')) return;
      if (!isEditMode()) return;
      openBookingEditor(parseInt(row.dataset.idx));
    });
  });
}

// ─── To Book (todo) section ───────────────────────────────────────────────────

function renderTodos() {
  const container = $('#todo-section');
  if (!container) return;

  const today = todayInTrip();
  const day2  = new Date(Date.now() + (9 + 2*24) * 3600000).toISOString().slice(0, 10);
  const day14 = new Date(Date.now() + (9 + 14*24) * 3600000).toISOString().slice(0, 10);
  const allTodos = trip.bookings.filter(b => b.category === 'todo');
  const pending = allTodos.filter(b => !b.completed);
  const done = allTodos.filter(b => b.completed);

  if (allTodos.length === 0 && !isEditMode()) { container.innerHTML = ''; return; }

  const groups = [
    { key: 'overdue', label: 'Overdue',  items: pending.filter(b => b.bookByDate && b.bookByDate < today) },
    { key: 'now',     label: 'Now',      items: pending.filter(b => b.bookByDate && b.bookByDate >= today && b.bookByDate <= day2) },
    { key: 'next',    label: 'Next',     items: pending.filter(b => b.bookByDate && b.bookByDate > day2  && b.bookByDate <= day14) },
    { key: 'soon',    label: 'Soon',     items: pending.filter(b => !b.bookByDate || b.bookByDate > day14) },
  ].filter(g => g.items.length > 0);

  const renderItem = (b) => {
    const idx = trip.bookings.indexOf(b);
    const icon = TODO_TYPE_ICONS[b.bookingType] || '📋';
    const place = trip.places[b.colorKey];
    const today0  = todayInTrip();
    const overdue = b.bookByDate && b.bookByDate < today0;
    const actDate = b.activityDate
      ? ` <span class="todo-act-date">· on ${fmtBookingDate(b.activityDate)}</span>`
      : '';
    const dateLabel = b.bookByDate
      ? `<span class="todo-due${overdue ? ' todo-due-overdue' : ''}">Book by ${fmtBookingDate(b.bookByDate)}</span>`
      : '';
    const placeChip = place
      ? `<span class="todo-place" style="background:${place.bg};color:${place.color}">${place.emoji ? place.emoji + ' ' : ''}${escHtml(place.name)}</span>`
      : '';
    const urlLink = b.url
      ? `<a href="${escHtml(b.url)}" target="_blank" rel="noreferrer" class="todo-url-link" onclick="event.stopPropagation()" title="Open booking site">${ICONS.arrow}</a>`
      : '';
    return `
      <div class="todo-item${b.completed ? ' todo-done' : ''}" data-idx="${idx}">
        <button class="todo-check${b.completed ? ' todo-check-done' : ''}" data-idx="${idx}" title="${b.completed ? 'Mark undone' : 'Mark done'}">
          ${b.completed ? '✓' : ''}
        </button>
        <div class="todo-body">
          <div class="todo-title">${icon} ${escHtml(b.title)}${actDate}</div>
          <div class="todo-meta">${placeChip}${dateLabel}${b.notes ? `<span class="todo-notes">${escHtml(b.notes)}</span>` : ''}</div>
        </div>
        ${urlLink}
        ${isEditMode() ? `<button class="todo-edit-btn" data-idx="${idx}" title="Edit">✎</button>` : ''}
      </div>`;
  };

  const doneSection = done.length > 0 ? `
    <details class="todo-done-group">
      <summary>${done.length} done</summary>
      ${done.map(renderItem).join('')}
    </details>` : '';

  container.innerHTML = `
    <div class="todo-wrap${_todoCollapsed ? ' todo-collapsed' : ''}">
      <div class="todo-header todo-header-toggle">
        <span class="todo-title-main">📋 To Book${pending.length > 0 ? ` <span class="todo-count">${pending.length}</span>` : ''}</span>
        <div class="todo-header-actions">
          ${isEditMode() ? `<button class="btn btn-primary btn-xs todo-add-btn">+ Add</button>` : ''}
          <button class="todo-collapse-btn" title="${_todoCollapsed ? 'Expand' : 'Collapse'}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>
      </div>
      <div class="todo-list">
        ${groups.length > 0 ? groups.map(g => `
          <div class="todo-group">
            <div class="todo-group-label todo-group-${g.key}">${g.label}</div>
            ${g.items.map(renderItem).join('')}
          </div>`).join('') : (isEditMode() ? `<p class="todo-empty">Nothing to book yet — add your first item</p>` : '')}
        ${doneSection}
      </div>
    </div>`;

  // Checkbox toggle
  container.querySelectorAll('.todo-check').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isEditMode()) return;
      const idx = parseInt(btn.dataset.idx);
      const b = trip.bookings[idx];
      if (!b) return;
      const wasDone = b.completed;
      b.completed = !wasDone;
      b.completedAt = b.completed ? new Date().toISOString() : null;
      saveTrip();
      renderTodos();
      if (b.completed) {
        showUndoToast(`"${b.title}" marked done`, () => {
          b.completed = false; b.completedAt = null;
          saveTrip(); renderTodos();
        });
      }
    });
  });

  // Edit button
  container.querySelectorAll('.todo-edit-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openBookingEditor(parseInt(btn.dataset.idx));
    });
  });

  // Add button
  container.querySelector('.todo-add-btn')?.addEventListener('click', () => {
    openNewBookingForm('todo');
  });

  // Collapse toggle
  container.querySelector('.todo-collapse-btn')?.addEventListener('click', () => {
    _todoCollapsed = !_todoCollapsed;
    localStorage.setItem('raahi_todo_collapsed', _todoCollapsed ? '1' : '0');
    renderTodos();
  });

  // Header row also toggles (click anywhere on header except buttons)
  container.querySelector('.todo-header-toggle')?.addEventListener('click', (e) => {
    if (e.target.closest('button')) return; // let buttons handle themselves
    _todoCollapsed = !_todoCollapsed;
    localStorage.setItem('raahi_todo_collapsed', _todoCollapsed ? '1' : '0');
    renderTodos();
  });
}

function scrollToTodo(idx) {
  // Navigate to bookings section, then highlight the todo
  const section = document.querySelector('#bookings');
  if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => {
    const el = document.querySelector(`.todo-item[data-idx="${idx}"]`);
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('todo-highlight'); setTimeout(() => el.classList.remove('todo-highlight'), 1500); }
  }, 400);
}

function buildTodoFields(b) {
  const today = todayInTrip();
  const typeOpt = (val, label) =>
    `<option value="${val}"${(b.bookingType || 'transport') === val ? ' selected' : ''}>${label}</option>`;
  return `
    <div class="bpf-field">
      <label>What needs to be booked? <span class="bpf-req">*</span></label>
      <input type="text" name="title" value="${escHtml(b.title || '')}" required
             placeholder="e.g. Ferry to Itsukushima, JR Pass, Car rental" autocomplete="off">
    </div>
    <div class="bpf-row">
      <div class="bpf-field">
        <label>Type</label>
        <select name="bookingType" class="bpf-select">
          ${typeOpt('transport','🚆 Transport')}
          ${typeOpt('hotel','🏨 Hotel')}
          ${typeOpt('experience','🎌 Experience')}
          ${typeOpt('document','📄 Document')}
          ${typeOpt('other','📋 Other')}
        </select>
      </div>
      <div class="bpf-field">
        <label>Place</label>
        <select name="colorKey" class="bpf-select">${placePickerHtml(b.colorKey, false)}</select>
      </div>
    </div>
    <div class="bpf-row">
      <div class="bpf-field">
        <label>Activity date <span class="bpf-hint-inline">when it happens</span></label>
        <input type="date" name="activityDate" value="${b.activityDate || ''}">
      </div>
      <div class="bpf-field">
        <label>Book by <span class="bpf-hint-inline">deadline</span></label>
        <input type="date" name="bookByDate" value="${b.bookByDate || ''}">
      </div>
    </div>
    <div class="bpf-field">
      <label>Booking site (optional)</label>
      <input type="url" name="url" value="${escHtml(b.url || '')}" placeholder="https://...">
    </div>
    <div class="bpf-field">
      <label>Notes</label>
      <textarea name="notes" rows="2" placeholder="Seat preference, lead time, cancellation policy...">${escHtml(b.notes || '')}</textarea>
    </div>`;
}

// ===================================================================
//  WORKER / EMAIL INBOX
// ===================================================================

const WORKER_URL      = 'https://raahi-worker.prashant-balepur.workers.dev';
const VAPID_PUBLIC_KEY = 'BGwEX2T12X2xkmVvfoAs7DT8VLA2xTIC0jYO7pyKIHDmC3dAtEpeD8sVlIfJ1v-4AwplAfvBBPO2NoemRhIajIw';

// ─── Push / Service-worker helpers ───────────────────────────────────────────

function urlBase64ToUint8Array(b64) {
  const pad = '='.repeat((4 - b64.length % 4) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return null;
  try {
    return await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  } catch (err) {
    console.warn('SW registration failed:', err);
    return null;
  }
}

async function getOrCreatePushSubscription(reg) {
  try {
    const existing = await reg.pushManager.getSubscription();
    if (existing) return existing;
    return await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });
  } catch (err) {
    console.warn('Push subscription failed:', err);
    return null;
  }
}

async function sendSubscriptionToWorker(sub) {
  try {
    await fetch(`${WORKER_URL}/api/push/subscribe`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(sub.toJSON ? sub.toJSON() : sub),
    });
  } catch {}
}

async function fetchPending() {
  try {
    const res = await fetch(`${WORKER_URL}/api/pending`, { headers: authHeaders() });
    if (!res.ok) return [];
    // Show this trip's bookings, plus any not matched to a trip
    return (await res.json()).filter(b => !b.tripId || b.tripId === TRIP_ID);
  } catch { return []; }
}

async function acceptPending(id) {
  try {
    const res = await fetch(`${WORKER_URL}/api/pending/${id}/accept`, { method: 'POST', headers: authHeaders() });
    return res.ok;
  } catch { return false; }
}

async function rejectPending(id) {
  try {
    const res = await fetch(`${WORKER_URL}/api/pending/${id}`, { method: 'DELETE', headers: authHeaders() });
    return res.ok;
  } catch { return false; }
}

// Convert Worker booking format → app booking format
function workerBookingToLocal(wb) {
  const categoryMap = {
    hotel: 'hotel', flight: 'flight',
    train: 'rail', transport: 'rail',
    restaurant: 'activity', activity: 'activity',
    event: 'activity', ticket: 'activity',
    other: 'hotel',
  };
  const iconMap = {
    hotel: 'hotel', flight: 'plane',
    train: 'train', transport: 'train',
    restaurant: 'calendar', activity: 'calendar',
    event: 'calendar', ticket: 'calendar',
    other: 'hotel',
  };

  const category = categoryMap[wb.type] || 'hotel';

  // Flights are between places, not in one — always transit
  // Hotels/activities: assign colorKey via date first (most reliable),
  // then fall back to city name matching.
  let colorKey = 'transit';

  // ── Strategy 1: match by check-in date ──────────────────────────────────
  // trip.days already maps each date to its placeKey — this is ground truth.
  const checkInDate = wb.checkIn || wb.activityDate || wb.transitDate;
  if (category !== 'flight' && checkInDate) {
    const matchDay = trip.days.find(d =>
      d.date === checkInDate && d.placeKey !== 'transit' && d.placeKey !== 'home'
    );
    if (matchDay && trip.places[matchDay.placeKey]) colorKey = matchDay.placeKey;
  }

  // ── Strategy 2: city-name match as fallback ──────────────────────────────
  // Use exact-first ordering: prefer exact match > name-contains > contains-name
  if (colorKey === 'transit' && category !== 'flight' && wb.city) {
    const cityLower = wb.city.toLowerCase().trim();
    let bestKey = null, bestScore = 99;
    for (const [key, place] of Object.entries(trip.places || {})) {
      if (key === 'transit' || key === 'home') continue;
      const pname = (place.name || '').toLowerCase();
      const score = pname === cityLower     ? 0   // exact
        : pname.includes(cityLower)         ? 1   // place name contains city
        : cityLower.includes(pname)         ? 2   // city contains place name
        : 99;
      if (score < bestScore) { bestScore = score; bestKey = key; }
    }
    if (bestKey && bestScore < 99) colorKey = bestKey;
  }

  // Format cost string
  let costStr = '';
  if (wb.cost) {
    const syms = { JPY: '¥', USD: '$', EUR: '€', GBP: '£' };
    const sym = syms[wb.currency] || (wb.currency ? wb.currency + ' ' : '');
    costStr = wb.currency === 'JPY'
      ? `${sym}${Math.round(wb.cost).toLocaleString()}`
      : `${sym}${wb.cost}`;
  }

  const booking = {
    id:           generateId(),
    category,
    icon:         iconMap[wb.type] || 'hotel',
    title:        wb.name || 'Booking',
    confirmation: wb.confirmationNumber || '',
    colorKey,
    cost:         costStr,
    notes:        wb.notes || '',
  };

  if (category === 'hotel') {
    booking.checkIn      = wb.checkIn      || '';
    booking.checkOut     = wb.checkOut     || '';
    booking.neighborhood = wb.neighborhood || detectNeighborhood(wb.name || '');
    booking.address      = wb.address      || '';
    // Room type: prefer explicit field, fall back to first line of notes
    const firstNote = (wb.notes || '').split('\n')[0].trim();
    if (wb.room) { booking.notes = [wb.room, wb.notes].filter(Boolean).join('\n'); }
    else if (firstNote) { /* notes already has room in first line */ }
  } else if (category === 'activity') {
    booking.activityDate = wb.activityDate || wb.checkIn || wb.transitDate || '';
    booking.activityTime = wb.activityTime || wb.time    || '';
    booking.address      = wb.address      || '';
  } else if (category === 'rail') {
    // Claude returns structured train fields
    booking.transitDate = wb.transitDate || wb.checkIn || '';
    booking.transitTime = wb.transitTime || wb.time    || '';
    booking.transitFrom = wb.transitFrom || '';
    booking.transitTo   = wb.transitTo   || '';
  } else if (category === 'flight') {
    // Claude returns outbound/inbound leg objects — pass them straight through
    const emptyLeg = { flight: '', departAirport: '', arriveAirport: '', departDate: '', departTime: '', arriveDate: '', arriveTime: '' };
    booking.outbound = wb.outbound ? { ...emptyLeg, ...wb.outbound } : emptyLeg;
    booking.inbound  = wb.inbound  ? { ...emptyLeg, ...wb.inbound  } : emptyLeg;
  }

  return booking;
}

let pendingBookings = [];

function updateInboxBadge(count) {
  // Alert in the trip header
  const alert = $('#inbox-alert');
  if (alert) {
    alert.hidden = !count;
    alert.textContent = `📬 ${count} booking${count > 1 ? 's' : ''} waiting for your review →`;
  }
  // Bookings-section toolbar badge (desktop, inside section)
  const badge = $('#inbox-badge');
  if (badge) { badge.textContent = count; badge.style.display = count > 0 ? 'inline-flex' : 'none'; }
  // Sticky nav "Bookings" link badge
  const snavBadge = $('#snav-inbox-badge');
  if (snavBadge) { snavBadge.textContent = count; snavBadge.style.display = count > 0 ? 'inline-flex' : 'none'; }
  // Mobile bottom nav Bookings tab dot badge
  const mnavBadge = $('#mnav-inbox-badge');
  if (mnavBadge) { mnavBadge.style.display = count > 0 ? 'block' : 'none'; }
}

const INBOX_ICONS = {
  hotel: '🏨', flight: '✈️', train: '🚅', transport: '🚌',
  restaurant: '🍽️', activity: '⛩️', other: '📋',
};

function renderInbox(items) {
  const container = $('#inbox-section');
  if (!container) return;

  if (!items.length) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = `
    <div class="inbox-wrap">
      <div class="inbox-header">
        <span class="inbox-title">📬 From email <span class="inbox-count">${items.length}</span></span>
        <span class="inbox-hint">Review and add to your trip</span>
      </div>
      <div class="inbox-list">
        ${items.map(wb => {
          const icon = INBOX_ICONS[wb.type] || '📋';

          // Build route + date lines per booking type
          let routeStr = '', dateStr = '';
          if (wb.type === 'flight') {
            const ob = wb.outbound || {};
            const ib = wb.inbound  || {};
            const hasReturn = !!(ib.departDate);
            const route = j => `${j.departAirport || '?'} → ${j.arriveAirport || '?'}`;
            routeStr = (ob.departAirport || ob.arriveAirport)
              ? route(ob) + (hasReturn ? ` · ${route(ib)}` : '')
              : '';
            const dep = ob.departDate ? fmtBookingDate(ob.departDate) : '';
            const ret = hasReturn     ? fmtBookingDate(ib.departDate) : '';
            dateStr = dep ? (ret ? `${dep} → ${ret}` : dep) : '';
          } else if (wb.type === 'train') {
            routeStr = (wb.transitFrom || wb.transitTo)
              ? `${wb.transitFrom || '?'} → ${wb.transitTo || '?'}`
              : '';
            dateStr = wb.transitDate ? fmtBookingDate(wb.transitDate) : '';
          } else {
            const d1 = wb.checkIn  ? fmtBookingDate(wb.checkIn)  : '';
            const d2 = wb.checkOut ? fmtBookingDate(wb.checkOut) : '';
            dateStr = d1 ? (d2 ? `${d1} → ${d2}` : d1) : '';
          }

          const confBadge = wb.confidence === 'low'
            ? '<span class="inbox-conf inbox-conf-low">low confidence</span>'
            : wb.confidence === 'medium'
              ? '<span class="inbox-conf inbox-conf-med">review</span>'
              : '';
          return `
            <div class="inbox-card" data-id="${wb.id}">
              <div class="inbox-card-icon">${icon}</div>
              <div class="inbox-card-body">
                <div class="inbox-card-name">${escHtml(wb.name || 'Booking')} ${confBadge}</div>
                ${routeStr ? `<div class="inbox-card-date">${escHtml(routeStr)}</div>` : ''}
                ${dateStr  ? `<div class="inbox-card-meta">${dateStr}</div>`            : ''}
                ${[wb.outbound, wb.inbound].flatMap(j => j?.segments || (j?.departAirport ? [j] : []))
                  .map(l => `<div class="inbox-card-meta">${escHtml(segmentText(l))}</div>`).join('')}
                ${!routeStr && wb.city ? `<div class="inbox-card-meta">${escHtml(wb.city)}</div>` : ''}
                ${wb.confirmationNumber ? `<div class="inbox-card-meta">Ref: ${escHtml(wb.confirmationNumber)}</div>` : ''}
              </div>
              <div class="inbox-card-actions">
                <button class="inbox-btn inbox-btn-accept" data-id="${wb.id}">✓ Add</button>
                <button class="inbox-btn inbox-btn-reject" data-id="${wb.id}">✕</button>
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>`;

  // Accept
  container.querySelectorAll('.inbox-btn-accept').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const wb = pendingBookings.find(b => b.id === id);
      if (!wb) return;

      // View-only mode: accepting without a write token would save locally but
      // never push to KV — other devices would never see it. Prompt to unlock.
      if (!isEditMode()) {
        const card = btn.closest('.inbox-card');
        // Remove any existing prompt first (idempotent)
        card.querySelector('.inbox-edit-prompt')?.remove();
        const prompt = document.createElement('div');
        prompt.className = 'inbox-edit-prompt';
        prompt.innerHTML =
          '🔒 Edit mode required to save &amp; sync&ensp;' +
          '<button class="inbox-edit-unlock">Unlock</button>';
        prompt.querySelector('.inbox-edit-unlock').addEventListener('click', () => {
          openEditPinModal();
        });
        card.appendChild(prompt);
        return;
      }

      btn.textContent = '…';
      btn.disabled = true;
      const ok = await acceptPending(id);
      if (ok) {
        const newBooking = workerBookingToLocal(wb);
        trip.bookings.push(newBooking);
        if (newBooking.category === 'hotel') syncHotelActivities(newBooking);
        saveTrip();
        // Regenerate AI summary for the affected day(s)
        const affectedDate = newBooking.activityDate || newBooking.checkIn || newBooking.transitDate;
        if (affectedDate) {
          const affectedIdx = trip.days.findIndex(d => d.date === affectedDate);
          if (affectedIdx >= 0) generateDaySummary(affectedIdx);
        }
        pendingBookings = pendingBookings.filter(b => b.id !== id);
        renderInbox(pendingBookings);
        renderBookings();
        updateInboxBadge(pendingBookings.length);
        // Auto-match: find a to-do that this booking likely fulfills
        const typeToBookingType = { hotel:'hotel', flight:'flight', rail:'transport', activity:'experience' };
        const matchingTodos = trip.bookings.filter(b => {
          if (b.category !== 'todo' || b.completed) return false;
          if (b.colorKey && b.colorKey !== newBooking.colorKey && newBooking.colorKey !== 'transit') return false;
          const btype = typeToBookingType[newBooking.category];
          if (b.bookingType && btype && b.bookingType !== btype) return false;
          return true;
        });
        if (matchingTodos.length === 1) {
          const todo = matchingTodos[0];
          showActionToast(`Fulfills "${todo.title}"?`, 'Mark done', () => {
            todo.completed = true;
            todo.completedAt = new Date().toISOString();
            saveTrip();
            renderTodos();
            renderBookingFilters();
          });
        }
      } else {
        btn.textContent = '✓ Add';
        btn.disabled = false;
      }
    });
  });

  // Reject
  container.querySelectorAll('.inbox-btn-reject').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      btn.closest('.inbox-card').style.opacity = '0.4';
      await rejectPending(id);
      pendingBookings = pendingBookings.filter(b => b.id !== id);
      renderInbox(pendingBookings);
      updateInboxBadge(pendingBookings.length);
    });
  });
}

async function initInbox() {
  pendingBookings = await fetchPending();
  renderInbox(pendingBookings);
  updateInboxBadge(pendingBookings.length);

  // Poll every 5 minutes (not 30s — KV list ops are limited on free tier)
  setInterval(async () => {
    if (document.visibilityState !== 'visible') return;
    const fresh = await fetchPending();
    if (JSON.stringify(fresh) !== JSON.stringify(pendingBookings)) {
      pendingBookings = fresh;
      renderInbox(pendingBookings);
      updateInboxBadge(pendingBookings.length);
    }
  }, 300_000);

  // Refresh on tab focus, but throttle to at most once per minute
  let lastInboxRefresh = Date.now();
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible') return;
    if (Date.now() - lastInboxRefresh < 60_000) return;
    lastInboxRefresh = Date.now();
    const fresh = await fetchPending();
    if (JSON.stringify(fresh) !== JSON.stringify(pendingBookings)) {
      pendingBookings = fresh;
      renderInbox(pendingBookings);
      updateInboxBadge(pendingBookings.length);
    }
  });
}

// ===================================================================
//  Booking Panel (slide-out editor)
// ===================================================================

function tripDateRange() {
  return { min: trip.meta.startDate || '', max: trip.meta.endDate || '' };
}

function placePickerHtml(selected, required) {
  const opts = Object.entries(trip.places)
    .filter(([k]) => k !== 'home')
    .map(([key, p]) => `<option value="${key}"${key === selected ? ' selected' : ''}>${p.emoji} ${p.name}</option>`)
    .join('');
  return `<option value=""${!selected ? ' selected' : ''}>— Select place —</option>${opts}`;
}

function openBookingPanel(title, formHtml, onSubmit, onDelete) {
  const panel = $('#booking-panel');
  const body = $('#booking-panel-body');
  const titleEl = panel.querySelector('.booking-panel-title');
  titleEl.textContent = title;

  body.innerHTML = `<form class="bpf" id="bpf-form">${formHtml}
    <div class="bpf-actions">
      <button type="submit" class="btn btn-primary">Save</button>
      ${onDelete ? '<button type="button" class="btn btn-danger bpf-delete">Delete Booking</button>' : ''}
      <button type="button" class="btn btn-outline bpf-cancel-bottom">Cancel</button>
    </div>
  </form>`;

  panel.classList.add('open');
  const form = body.querySelector('#bpf-form');

  // Wire up date helpers
  wireUpDateHelpers(form);

  // Close handlers
  const close = () => panel.classList.remove('open');
  panel.querySelector('.booking-panel-close').onclick = close;
  panel.querySelector('.booking-panel-backdrop').onclick = close;

  // Cancel bottom button
  form.querySelector('.bpf-cancel-bottom')?.addEventListener('click', close);

  // Delete
  const delBtn = form.querySelector('.bpf-delete');
  if (delBtn && onDelete) delBtn.addEventListener('click', () => { close(); onDelete(); });

  // Submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    close();
    onSubmit(new FormData(form));
  });

  // Focus first input after a tick (panel animation)
  setTimeout(() => {
    const first = form.querySelector('input:not([readonly]):not([type="hidden"]), select');
    if (first) first.focus();
  }, 100);
}

function placeKeyForDate(dateStr) {
  if (!dateStr) return null;
  const day = trip.days.find(d => d.date === dateStr);
  return day?.placeKey || null;
}

function wireUpDateHelpers(form) {
  const { min, max } = tripDateRange();

  // Set all date inputs to trip range so picker opens in the right month
  form.querySelectorAll('input[type="date"]').forEach(inp => {
    if (!inp.min) inp.min = min;
    if (!inp.max) {
      const maxPlus = new Date(max + 'T00:00:00');
      maxPlus.setDate(maxPlus.getDate() + 1);
      inp.max = maxPlus.toISOString().slice(0, 10);
    }
  });

  // Auto-suggest place from check-in date
  const placeSel = form.querySelector('select[name="colorKey"]');
  const autoSuggestPlace = (dateStr) => {
    if (!placeSel || !dateStr) return;
    const key = placeKeyForDate(dateStr);
    if (key && placeSel.value === '') placeSel.value = key;
  };

  // Hotel stay dates — single range picker
  const rangeInput = form.querySelector('.bpf-date-range');
  const ciHidden   = form.querySelector('input[name="checkIn"]');
  const coHidden   = form.querySelector('input[name="checkOut"]');
  const nights     = form.querySelector('input[name="_nights"]');
  if (rangeInput && ciHidden && coHidden && window.flatpickr) {
    const maxPlus = max ? (() => { const d = new Date(max + 'T00:00:00'); d.setDate(d.getDate() + 1); return d; })() : null;
    const fp = flatpickr(rangeInput, {
      mode: 'range',
      dateFormat: 'M j, Y',
      rangeSeparator: ' → ',
      minDate: min || null,
      maxDate: maxPlus || null,
      onChange(selectedDates) {
        ciHidden.value = selectedDates[0] ? selectedDates[0].toISOString().slice(0, 10) : '';
        coHidden.value = selectedDates[1] ? selectedDates[1].toISOString().slice(0, 10) : '';
        if (nights) nights.value = calcNights(ciHidden.value, coHidden.value) || '';
        autoSuggestPlace(ciHidden.value);
      }
    });
    // Pre-fill existing dates — must parse to Date objects first;
    // also fix the display value since setDate ignores rangeSeparator
    if (ciHidden.value && coHidden.value) {
      const d1 = fp.parseDate(ciHidden.value, 'Y-m-d');
      const d2 = fp.parseDate(coHidden.value, 'Y-m-d');
      fp.setDate([d1, d2]);
      rangeInput.value = fp.selectedDates.map(d => fp.formatDate(d, fp.config.dateFormat)).join(fp.config.rangeSeparator);
    }
  }

  // Transit date → auto-suggest place
  const td = form.querySelector('input[name="transitDate"]');
  if (td) {
    td.addEventListener('change', () => autoSuggestPlace(td.value));
  }

  // Transit From/To "Other" toggle + hidden input sync
  form.querySelectorAll('.bpf-place-or-other').forEach(wrapper => {
    const sel = wrapper.querySelector('select');
    const otherInp = wrapper.querySelector('.bpf-other-input');
    const hidden = wrapper.querySelector('input[type="hidden"]');
    if (!sel || !otherInp || !hidden) return;
    const syncHidden = () => {
      hidden.value = sel.value === '__other__' ? otherInp.value.trim() : (sel.value || '');
    };
    const toggle = () => {
      if (sel.value === '__other__') {
        otherInp.style.display = '';
        otherInp.focus();
      } else {
        otherInp.style.display = 'none';
        otherInp.value = '';
      }
      syncHidden();
    };
    sel.addEventListener('change', toggle);
    otherInp.addEventListener('input', syncHidden);
    toggle();
  });

  // Auto-generate transit title from From/To
  const fromHidden = form.querySelector('input[name="transitFrom"]');
  const toHidden = form.querySelector('input[name="transitTo"]');
  const titleInp = form.querySelector('input[name="title"]');
  if (fromHidden && toHidden && titleInp) {
    const autoTitle = () => {
      const f = fromHidden.value, t = toHidden.value;
      if (!f && !t) return;
      const current = titleInp.value.trim();
      if (!current || /^.+ → .+$/.test(current) || current === '') {
        if (f && t) titleInp.value = `${f} → ${t}`;
        else if (f) titleInp.value = `${f} →`;
        else if (t) titleInp.value = `→ ${t}`;
      }
    };
    const observe = () => setTimeout(autoTitle, 0);
    form.querySelectorAll('.bpf-transit-sel').forEach(s => s.addEventListener('change', observe));
    form.querySelectorAll('.bpf-other-input').forEach(i => i.addEventListener('input', observe));
  }
}

// Detects a neighbourhood from a hotel name using common Japanese districts.
function detectNeighborhood(hotelName) {
  const hoods = [
    // Tokyo
    'Ginza','Shinjuku','Shibuya','Akihabara','Asakusa','Harajuku','Roppongi',
    'Ueno','Marunouchi','Nihonbashi','Odaiba','Ikebukuro','Ebisu','Daikanyama',
    'Shimokitazawa','Nakameguro','Toranomon','Azabu','Minami-Aoyama','Minami Aoyama',
    'Nishi-Shinjuku','Yaesu','Otemachi','Kanda','Akasaka','Hiroo',
    // Kyoto
    'Gion','Higashiyama','Arashiyama','Fushimi','Kawaramachi','Nishiki',
    // Osaka
    'Dotonbori','Namba','Shinsaibashi','Umeda','Naamba',
    // Hiroshima
    'Naka-ku','Motomachi','Hatchobori','Kamiya-cho','Nagarekawa','Minamimachi',
    'Ote-machi','Hacchobori',
    // Kobe
    'Kitano','Sannomiya','Motomachi','Harborland','Kitanocho',
    // Miyajima / Itsukushima
    'Miyajimaguchi',
    // Generic ward suffixes (match e.g. "Naka-ku" in addresses)
    'Naka','Minami','Nishi','Higashi','Kita',
  ];
  const lower = hotelName.toLowerCase();
  return hoods.find(h => lower.includes(h.toLowerCase())) || '';
}

function buildHotelFields(b) {
  const { min, max } = tripDateRange();
  const autoNeighbor = b.neighborhood || detectNeighborhood(b.title || '');
  return `
    <div class="bpf-field">
      <label>Place <span class="bpf-req">*</span></label>
      <select name="colorKey" class="bpf-select" required>${placePickerHtml(b.colorKey, true)}</select>
    </div>
    <div class="bpf-field">
      <label>Hotel name <span class="bpf-req">*</span></label>
      <input type="text" name="title" value="${escHtml(b.title)}" required placeholder="e.g. Aloft Tokyo Ginza">
    </div>
    <div class="bpf-row">
      <div class="bpf-field">
        <label>Neighbourhood</label>
        <input type="text" name="neighborhood" value="${escHtml(autoNeighbor)}" placeholder="e.g. Ginza">
      </div>
      <div class="bpf-field">
        <label>Address</label>
        <input type="text" name="address" value="${escHtml(b.address || '')}" placeholder="Street address">
      </div>
    </div>
    <div class="bpf-row">
      <div class="bpf-field">
        <label>Stay dates <span class="bpf-req">*</span></label>
        <input type="text" class="bpf-date-range" placeholder="Check-in → Check-out" autocomplete="off" readonly>
        <input type="hidden" name="checkIn" value="${b.checkIn || ''}">
        <input type="hidden" name="checkOut" value="${b.checkOut || ''}">
      </div>
      <div class="bpf-field bpf-field-sm">
        <label>Nights</label>
        <input type="text" name="_nights" value="${calcNights(b.checkIn, b.checkOut) || ''}" readonly class="bpf-readonly">
      </div>
    </div>
    <div class="bpf-row">
      <div class="bpf-field">
        <label>Confirmation #</label>
        <input type="text" name="confirmation" value="${escHtml(b.confirmation || '')}">
      </div>
      <div class="bpf-field">
        <label>Cost</label>
        <input type="text" name="cost" value="${escHtml(b.cost || '')}" placeholder="e.g. $500 or 50,000 pts">
      </div>
    </div>
    <div class="bpf-field">
      <label>Notes</label>
      <textarea name="notes" rows="2" placeholder="Room type, phone...">${escHtml(b.notes || '')}</textarea>
    </div>
    <div class="bpf-field">
      <label>Booking URL</label>
      <input type="url" name="url" value="${escHtml(b.url || '')}" placeholder="https://...">
    </div>`;
}

function buildFlightFields(b) {
  const legHtml = (leg, prefix, label) => {
    if (!leg) leg = {};
    return `
    <fieldset class="bpf-fieldset">
      <legend>${label}</legend>
      <div class="bpf-row">
        <div class="bpf-field"><label>Flight #</label>
          <input type="text" name="${prefix}_flight" value="${escHtml(leg.flight || '')}" placeholder="UA 837"></div>
        <div class="bpf-field"><label>From</label>
          <input type="text" name="${prefix}_departAirport" value="${escHtml(leg.departAirport || '')}" placeholder="SFO" maxlength="4" style="text-transform:uppercase"></div>
        <div class="bpf-field"><label>To</label>
          <input type="text" name="${prefix}_arriveAirport" value="${escHtml(leg.arriveAirport || '')}" placeholder="NRT" maxlength="4" style="text-transform:uppercase"></div>
      </div>
      <div class="bpf-row">
        <div class="bpf-field"><label>Depart</label>
          <input type="date" name="${prefix}_departDate" value="${leg.departDate || ''}"></div>
        <div class="bpf-field"><label>Time</label>
          <input type="time" name="${prefix}_departTime" value="${leg.departTime || ''}"></div>
      </div>
      <div class="bpf-row">
        <div class="bpf-field"><label>Arrive</label>
          <input type="date" name="${prefix}_arriveDate" value="${leg.arriveDate || ''}"></div>
        <div class="bpf-field"><label>Time</label>
          <input type="time" name="${prefix}_arriveTime" value="${leg.arriveTime || ''}"></div>
      </div>
    </fieldset>`;
  };
  return `
    <div class="bpf-field">
      <label>Place</label>
      <select name="colorKey" class="bpf-select">${placePickerHtml(b.colorKey, false)}</select>
    </div>
    <div class="bpf-field">
      <label>Title <span class="bpf-req">*</span></label>
      <input type="text" name="title" value="${escHtml(b.title)}" required placeholder="e.g. United SFO ↔ NRT">
    </div>
    ${legHtml(b.outbound, 'out', 'Outbound')}
    ${legHtml(b.inbound, 'in', 'Return')}
    <div class="bpf-row">
      <div class="bpf-field"><label>Confirmation #</label>
        <input type="text" name="confirmation" value="${escHtml(b.confirmation || '')}"></div>
      <div class="bpf-field"><label>Cost</label>
        <input type="text" name="cost" value="${escHtml(b.cost || '')}"></div>
    </div>
    <div class="bpf-field">
      <label>Notes</label>
      <textarea name="notes" rows="2" placeholder="Aircraft, class...">${escHtml(b.notes || '')}</textarea>
    </div>
    <div class="bpf-field">
      <label>Booking URL</label>
      <input type="url" name="url" value="${escHtml(b.url || '')}" placeholder="https://...">
    </div>`;
}

function transitPlacePickerHtml(selected) {
  const places = Object.entries(trip.places)
    .filter(([k]) => k !== 'home')
    .map(([key, p]) => ({ key, name: p.name, emoji: p.emoji }));
  const matchKey = places.find(p => p.name === selected);
  const isOther = selected && !matchKey;
  let opts = '<option value="">—</option>';
  places.forEach(p => {
    opts += `<option value="${escHtml(p.name)}"${p.name === selected ? ' selected' : ''}>${p.emoji} ${p.name}</option>`;
  });
  opts += `<option value="__other__"${isOther ? ' selected' : ''}>Other…</option>`;
  return opts;
}

function buildTransitFields(b) {
  const { min, max } = tripDateRange();
  const fromIsOther = b.transitFrom && !Object.values(trip.places).some(p => p.name === b.transitFrom);
  const toIsOther = b.transitTo && !Object.values(trip.places).some(p => p.name === b.transitTo);
  return `
    <div class="bpf-field">
      <label>Place</label>
      <select name="colorKey" class="bpf-select">${placePickerHtml(b.colorKey, false)}</select>
    </div>
    <div class="bpf-field">
      <label>Title <span class="bpf-req">*</span></label>
      <input type="text" name="title" value="${escHtml(b.title)}" required placeholder="e.g. Shinkansen Tokyo → Kyoto">
    </div>
    <div class="bpf-row">
      <div class="bpf-field"><label>Date <span class="bpf-req">*</span></label>
        <input type="date" name="transitDate" value="${b.transitDate || (b.legs?.[0]?.date) || ''}" required min="${min}" max="${max}"></div>
      <div class="bpf-field"><label>Time</label>
        <input type="time" name="transitTime" value="${b.transitTime || ''}"></div>
    </div>
    <div class="bpf-row">
      <div class="bpf-field bpf-place-or-other"><label>From</label>
        <input type="hidden" name="transitFrom" value="${escHtml(b.transitFrom || '')}">
        <select class="bpf-select bpf-transit-sel">${transitPlacePickerHtml(b.transitFrom || '')}</select>
        <input type="text" class="bpf-other-input" value="${fromIsOther ? escHtml(b.transitFrom) : ''}" placeholder="Enter location" style="display:${fromIsOther ? '' : 'none'}; margin-top:6px">
      </div>
      <div class="bpf-field bpf-place-or-other"><label>To</label>
        <input type="hidden" name="transitTo" value="${escHtml(b.transitTo || '')}">
        <select class="bpf-select bpf-transit-sel">${transitPlacePickerHtml(b.transitTo || '')}</select>
        <input type="text" class="bpf-other-input" value="${toIsOther ? escHtml(b.transitTo) : ''}" placeholder="Enter location" style="display:${toIsOther ? '' : 'none'}; margin-top:6px">
      </div>
    </div>
    <div class="bpf-row">
      <div class="bpf-field"><label>Confirmation #</label>
        <input type="text" name="confirmation" value="${escHtml(b.confirmation || '')}"></div>
      <div class="bpf-field"><label>Cost</label>
        <input type="text" name="cost" value="${escHtml(b.cost || '')}"></div>
    </div>
    <div class="bpf-field">
      <label>Notes</label>
      <textarea name="notes" rows="2" placeholder="Seat, platform...">${escHtml(b.notes || '')}</textarea>
    </div>
    <div class="bpf-field">
      <label>Booking URL</label>
      <input type="url" name="url" value="${escHtml(b.url || '')}" placeholder="https://...">
    </div>`;
}

function buildActivityFields(b) {
  const { min, max } = tripDateRange();
  return `
    <div class="bpf-field">
      <label>Place</label>
      <select name="colorKey" class="bpf-select">${placePickerHtml(b.colorKey, false)}</select>
    </div>
    <div class="bpf-field">
      <label>Activity name <span class="bpf-req">*</span></label>
      <input type="text" name="title" value="${escHtml(b.title)}" required placeholder="e.g. TeamLab Planets, Sushi Saito Dinner">
    </div>
    <div class="bpf-row">
      <div class="bpf-field"><label>Date <span class="bpf-req">*</span></label>
        <input type="date" name="activityDate" value="${b.activityDate || ''}" required min="${min}" max="${max}"></div>
      <div class="bpf-field"><label>Time</label>
        <input type="time" name="activityTime" value="${b.activityTime || ''}"></div>
    </div>
    <div class="bpf-field">
      <label>Address</label>
      <input type="text" name="address" value="${escHtml(b.address || '')}" placeholder="Street address or landmark">
    </div>
    <div class="bpf-row">
      <div class="bpf-field"><label>Confirmation #</label>
        <input type="text" name="confirmation" value="${escHtml(b.confirmation || '')}"></div>
      <div class="bpf-field"><label>Cost</label>
        <input type="text" name="cost" value="${escHtml(b.cost || '')}" placeholder="e.g. ¥3,200"></div>
    </div>
    <div class="bpf-field">
      <label>Notes</label>
      <textarea name="notes" rows="2" placeholder="Dress code, what to bring...">${escHtml(b.notes || '')}</textarea>
    </div>
    <div class="bpf-field">
      <label>Booking URL</label>
      <input type="url" name="url" value="${escHtml(b.url || '')}" placeholder="https://...">
    </div>`;
}

function readFormIntoBooking(fd, booking) {
  booking.title = fd.get('title')?.toString().trim() || '';
  booking.colorKey = fd.get('colorKey')?.toString() || booking.colorKey || 'transit';
  booking.url = fd.get('url')?.toString().trim() || '';
  booking.confirmation = fd.get('confirmation')?.toString().trim() || '';
  booking.cost = fd.get('cost')?.toString().trim() || '';
  booking.notes = fd.get('notes')?.toString().trim() || '';

  if (booking.category === 'hotel') {
    booking.checkIn      = fd.get('checkIn')      || '';
    booking.checkOut     = fd.get('checkOut')     || '';
    booking.neighborhood = fd.get('neighborhood')?.toString().trim() || '';
    booking.address      = fd.get('address')?.toString().trim()      || '';
  } else if (booking.category === 'activity') {
    booking.activityDate = fd.get('activityDate') || '';
    booking.activityTime = fd.get('activityTime') || '';
    booking.address      = fd.get('address')?.toString().trim() || '';
  } else if (booking.category === 'flight') {
    const readLeg = (prefix) => ({
      flight: fd.get(`${prefix}_flight`)?.toString().trim() || '',
      departAirport: fd.get(`${prefix}_departAirport`)?.toString().trim().toUpperCase() || '',
      arriveAirport: fd.get(`${prefix}_arriveAirport`)?.toString().trim().toUpperCase() || '',
      departDate: fd.get(`${prefix}_departDate`) || '',
      departTime: fd.get(`${prefix}_departTime`) || '',
      arriveDate: fd.get(`${prefix}_arriveDate`) || '',
      arriveTime: fd.get(`${prefix}_arriveTime`) || '',
    });
    const keep = (before, after) => before?.segments
      && ['departAirport', 'arriveAirport', 'departDate', 'departTime'].every(k => (before[k] || '') === after[k])
      ? { ...after, segments: before.segments } : after;
    booking.outbound = keep(booking.outbound, readLeg('out'));
    booking.inbound = keep(booking.inbound, readLeg('in'));
  } else if (booking.category === 'rail') {
    booking.transitDate = fd.get('transitDate') || '';
    booking.transitTime = fd.get('transitTime') || '';
    booking.transitFrom = fd.get('transitFrom')?.toString().trim() || '';
    booking.transitTo = fd.get('transitTo')?.toString().trim() || '';
  } else if (booking.category === 'todo') {
    booking.bookingType  = fd.get('bookingType')?.toString() || 'other';
    booking.activityDate = fd.get('activityDate') || '';
    booking.bookByDate   = fd.get('bookByDate')   || '';
  }
}

function openBookingEditor(idx) {
  if (!isEditMode()) return;
  const booking = trip.bookings[idx];
  if (!booking) return;
  const snapshot = JSON.parse(JSON.stringify(booking));

  let fields = '';
  if (booking.category === 'hotel')        fields = buildHotelFields(booking);
  else if (booking.category === 'flight')  fields = buildFlightFields(booking);
  else if (booking.category === 'activity') fields = buildActivityFields(booking);
  else if (booking.category === 'todo')    fields = buildTodoFields(booking);
  else                                      fields = buildTransitFields(booking);

  const catLabel = { hotel:'Hotel', flight:'Flight', rail:'Rail / Bus', activity:'Activity', todo:'To Book' }[booking.category] || 'Booking';

  openBookingPanel(`Edit ${catLabel}`, fields,
    (fd) => {
      readFormIntoBooking(fd, booking);
      if (booking.category === 'hotel') { syncBookingToStays(booking); syncHotelActivities(booking); }
      sortBookings();
      saveTrip();
      renderBookings();
      renderPlaces();
      showUndoToast('Booking updated', () => {
        Object.assign(trip.bookings[trip.bookings.indexOf(booking)] || {}, snapshot);
        if (snapshot.category === 'hotel') { syncBookingToStays(snapshot); syncHotelActivities(snapshot); }
        sortBookings();
        saveTrip();
        renderBookings();
        renderPlaces();
      });
    },
    () => {
      if (booking.category === 'hotel') { removeBookingStays(booking); removeHotelActivities(booking); }
      trip.bookings.splice(trip.bookings.indexOf(booking), 1);
      saveTrip();
      renderBookings();
      renderPlaces();
      showUndoToast('Booking deleted', () => {
        trip.bookings.push(snapshot);
        if (snapshot.category === 'hotel') { syncBookingToStays(snapshot); syncHotelActivities(snapshot); }
        sortBookings();
        saveTrip();
        renderBookings();
        renderPlaces();
      });
    }
  );
}

function openNewBookingForm(category) {
  if (!isEditMode()) return;
  if (!category) {
    // Show type picker in the panel
    const pickerHtml = `
      <p class="bpf-hint">What type of booking?</p>
      <div class="bpf-type-grid">
        <button type="button" class="bpf-type-btn" data-cat="hotel">${ICONS.hotel}<span>Hotel</span></button>
        <button type="button" class="bpf-type-btn" data-cat="flight">${ICONS.plane}<span>Flight</span></button>
        <button type="button" class="bpf-type-btn" data-cat="rail">${ICONS.train}<span>Rail / Bus</span></button>
        <button type="button" class="bpf-type-btn" data-cat="activity"><span style="font-size:1.4rem">🎟️</span><span>Activity</span></button>
        <button type="button" class="bpf-type-btn" data-cat="todo"><span style="font-size:1.4rem">📋</span><span>To Book</span></button>
      </div>`;
    openBookingPanel('New Booking', pickerHtml, () => {}, null);
    // Prevent form submit on type picker (no actual form fields yet)
    const form = $('#bpf-form');
    if (form) form.querySelector('.bpf-actions').style.display = 'none';
    // Wire type buttons
    document.querySelectorAll('.bpf-type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $('#booking-panel').classList.remove('open');
        setTimeout(() => openNewBookingForm(btn.dataset.cat), 200);
      });
    });
    return;
  }

  const iconMap = { flight:'plane', rail:'train', activity:'calendar', hotel:'hotel', todo:'checklist' };
  const blank = {
    category,
    icon: iconMap[category] || 'hotel',
    title: '', colorKey: '', confirmation: '', cost: '', notes: '', url: '',
  };
  if (category === 'hotel')    { blank.checkIn = ''; blank.checkOut = ''; blank.neighborhood = ''; blank.address = ''; }
  if (category === 'flight')   { blank.outbound = {}; blank.inbound = {}; }
  if (category === 'rail')     { blank.transitDate = ''; blank.transitTime = ''; blank.transitFrom = ''; blank.transitTo = ''; }
  if (category === 'activity') { blank.activityDate = ''; blank.activityTime = ''; blank.address = ''; }
  if (category === 'todo')     { blank.bookingType = 'transport'; blank.activityDate = ''; blank.bookByDate = ''; blank.completed = false; blank.completedAt = null; }

  let fields = '';
  if (category === 'hotel')        fields = buildHotelFields(blank);
  else if (category === 'flight')  fields = buildFlightFields(blank);
  else if (category === 'activity') fields = buildActivityFields(blank);
  else if (category === 'todo')    fields = buildTodoFields(blank);
  else                              fields = buildTransitFields(blank);

  const catLabel = { hotel:'Hotel', flight:'Flight', rail:'Rail / Bus', activity:'Activity', todo:'To Book' }[category] || category;

  openBookingPanel(`New ${catLabel}`, fields,
    (fd) => {
      readFormIntoBooking(fd, blank);
      trip.bookings.push(blank);
      if (category === 'hotel') { syncBookingToStays(blank); syncHotelActivities(blank); }
      sortBookings();
      saveTrip();
      renderBookings();
      renderPlaces();
      showUndoToast('Booking added', () => {
        const i = trip.bookings.indexOf(blank);
        if (i >= 0) {
          if (blank.category === 'hotel') { removeBookingStays(blank); removeHotelActivities(blank); }
          trip.bookings.splice(i, 1);
          saveTrip();
          renderBookings();
          renderPlaces();
        }
      });
    },
    null
  );
}

// Sync hotel booking dates/name to matching day.stay entries
function syncBookingToStays(hotelBooking) {
  if (hotelBooking.category !== 'hotel') return;
  const ci = hotelBooking.checkIn;
  const co = hotelBooking.checkOut;
  if (!ci || !co) return;

  trip.days.forEach(day => {
    if (day.date >= ci && day.date < co) {
      day.stay = day.stay || {};
      day.stay.hotel = hotelBooking.title;
      day.stay.confirmation = hotelBooking.confirmation || '';
      const firstNote = (hotelBooking.notes || '').split('\n')[0];
      if (firstNote) day.stay.room = firstNote;
    }
  });
}

// Remove day.stay entries for a deleted hotel booking
function removeBookingStays(hotelBooking) {
  if (hotelBooking.category !== 'hotel') return;
  const ci = hotelBooking.checkIn;
  const co = hotelBooking.checkOut;
  if (!ci || !co) return;

  trip.days.forEach(day => {
    if (day.date >= ci && day.date < co && day.stay?.hotel === hotelBooking.title) {
      day.stay = null;
    }
  });
}

// ── Hotel check-in / check-out auto-activities ──────────────────────────────
// Each hotel booking gets two linked activity entries (check-in at 15:00,
// check-out at 12:00). These are regular editable activity records; the
// linkedHotelId + checkType fields let us sync date/title changes back to them
// and avoid duplicates.  activityTime is intentionally NOT synced — user may
// override the default after creation.

function syncHotelActivities(hotel) {
  if (!hotel || hotel.category !== 'hotel') return;
  // Ensure the hotel has an id — manually-added hotels may lack one
  if (!hotel.id) hotel.id = generateId();

  const linked  = trip.bookings.filter(b =>
    b.category === 'activity' && b.linkedHotelId === hotel.id
  );
  const existIn  = linked.find(b => b.checkType === 'in');
  const existOut = linked.find(b => b.checkType === 'out');

  // Propagate hotel changes to existing linked activities
  if (existIn) {
    existIn.title        = `Check-in · ${hotel.title}`;
    existIn.activityDate = hotel.checkIn  || existIn.activityDate;
    existIn.colorKey     = hotel.colorKey || existIn.colorKey;
    if (hotel.confirmation) existIn.confirmation = hotel.confirmation;
  }
  if (existOut) {
    existOut.title        = `Check-out · ${hotel.title}`;
    existOut.activityDate = hotel.checkOut || existOut.activityDate;
    existOut.colorKey     = hotel.colorKey || existOut.colorKey;
    if (hotel.confirmation) existOut.confirmation = hotel.confirmation;
  }

  // Create any still missing
  if (!existIn && hotel.checkIn) {
    trip.bookings.push({
      id: generateId(), category: 'activity', checkType: 'in',
      title: `Check-in · ${hotel.title}`,
      activityDate: hotel.checkIn, activityTime: '15:00',
      colorKey: hotel.colorKey || '', linkedHotelId: hotel.id,
      autoGenerated: true,
      address: hotel.address || '', confirmation: hotel.confirmation || '',
      notes: '', cost: '', url: hotel.url || '',
    });
  }
  if (!existOut && hotel.checkOut) {
    trip.bookings.push({
      id: generateId(), category: 'activity', checkType: 'out',
      title: `Check-out · ${hotel.title}`,
      activityDate: hotel.checkOut, activityTime: '12:00',
      colorKey: hotel.colorKey || '', linkedHotelId: hotel.id,
      autoGenerated: true,
      address: hotel.address || '', confirmation: hotel.confirmation || '',
      notes: '', cost: '', url: hotel.url || '',
    });
  }
}

function removeHotelActivities(hotel) {
  if (!hotel || !hotel.id) return;
  trip.bookings = trip.bookings.filter(b =>
    !(b.category === 'activity' && b.linkedHotelId === hotel.id)
  );
}

function escHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

// ===================================================================
//  TRIP STATUS & COUNTDOWN
// ===================================================================

function getTripStatus() {
  const today = todayInTrip(); // current date where the trip is

  if (today < trip.meta.startDate) {
    // Days until trip — counted in calendar days
    const days = Math.round((parseDate(trip.meta.startDate) - parseDate(today)) / 86400000);
    return { phase: 'before', daysUntil: days };
  }
  if (today > trip.meta.endDate) {
    return { phase: 'after' };
  }

  // Simple string comparison — no timezone math needed
  const dayIndex = trip.days.findIndex(d => d.date === today);
  return { phase: 'during', dayIndex: dayIndex >= 0 ? dayIndex : 0, dayNum: dayIndex >= 0 ? dayIndex + 1 : 1 };
}

function renderCountdown() {
  const countdownEl = $('#countdown');
  if (!countdownEl) return;
  const status = getTripStatus();

  if (status.phase === 'before') {
    const firstDay = trip.days[0];
    const place = trip.places[firstDay.placeKey];
    const schedule = getSchedule(0);
    const firstItem = schedule[0];
    const detail = `Day 1: ${firstDay.title}${firstItem ? ' · ' + firstItem.title : ''}`;
    countdownEl.innerHTML = `
      <span class="countdown-main">${status.daysUntil} day${status.daysUntil !== 1 ? 's' : ''} until departure</span>
      <span class="countdown-detail">${detail}</span>`;
    countdownEl.dataset.dayIdx = '0';
    countdownEl.classList.add('countdown-clickable');
    countdownEl.onclick = () => openDayPanel(0);
  } else if (status.phase === 'during') {
    const todayIdx = status.dayIndex;
    const day = trip.days[todayIdx];
    const place = trip.places[day.placeKey];
    const schedule = getSchedule(todayIdx);
    const nowMinutes = nowMinutesInTrip();
    let nextItem = null;
    for (const item of schedule) {
      if (item.time) {
        const [hh, mm] = item.time.split(':').map(Number);
        if (hh * 60 + mm > nowMinutes) { nextItem = item; break; }
      }
    }
    const detail = nextItem
      ? `Next: ${to12h(nextItem.time)} ${nextItem.title}`
      : schedule.length > 0 ? `${schedule.length} activities today` : day.title;
    countdownEl.innerHTML = `
      <span class="countdown-main">Day ${status.dayNum} · ${place?.name || day.placeKey}</span>
      <span class="countdown-detail">${detail}</span>`;
    countdownEl.style.background = 'rgba(77,124,15,.25)';
    countdownEl.dataset.dayIdx = String(todayIdx);
    countdownEl.classList.add('countdown-clickable');
    countdownEl.onclick = () => openDayPanel(todayIdx);
  } else {
    countdownEl.textContent = 'Trip complete — welcome home!';
    countdownEl.style.background = 'rgba(197,61,45,.15)';
  }
}

function highlightToday() {
  const status = getTripStatus();
  if (status.phase !== 'during') return;

  requestAnimationFrame(() => {
    const cards = document.querySelectorAll('.day-card');
    if (!cards[status.dayIndex]) return;
    cards[status.dayIndex].classList.add('is-today');

    const header = cards[status.dayIndex].querySelector('.day-header');
    if (header && !header.querySelector('.today-badge')) {
      const badge = document.createElement('span');
      badge.className = 'today-badge';
      badge.textContent = 'Today';
      header.appendChild(badge);
    }
  });
}

function scrollToToday() {
  const status = getTripStatus();
  if (status.phase === 'during') {
    const cards = document.querySelectorAll('.day-card');
    if (cards[status.dayIndex]) {
      cards[status.dayIndex].scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Auto-open the panel for today
      setTimeout(() => openDayPanel(status.dayIndex), 500);
    }
  } else {
    showToast('Trip hasn\'t started yet — showing Day 1');
    const cards = document.querySelectorAll('.day-card');
    if (cards[0]) {
      cards[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
}

// ===================================================================
//  BULK PASTE
// ===================================================================

function initBulkPaste() {
  const modal = $('#bulk-modal');
  const openBtn = $('#bulk-open-btn');
  const closeBtn = $('#bulk-close');
  const form = $('#bulk-form');
  const preview = $('#bulk-preview');
  const textarea = $('#bulk-text');

  if (!modal || !openBtn) return;

  openBtn.addEventListener('click', () => { if (!isEditMode()) return; modal.classList.add('open'); textarea.focus(); });
  closeBtn.addEventListener('click', () => { modal.classList.remove('open'); form.reset(); preview.innerHTML = ''; });
  modal.addEventListener('click', (e) => { if (e.target === modal) { modal.classList.remove('open'); form.reset(); preview.innerHTML = ''; } });

  textarea.addEventListener('input', () => {
    const lines = textarea.value.split('\n').filter(l => l.trim());
    const parsed = lines.map(parseBulkLine).filter(Boolean);
    preview.innerHTML = parsed.length
      ? parsed.map(p => {
          const typeInfo = ITEM_TYPES[p.type] || ITEM_TYPES.attraction;
          return `<div class="bulk-preview-item">
            <span>${typeInfo.icon}</span>
            <span>${p.dayNum ? `Day ${p.dayNum}` : '?'}</span>
            <span>${p.time ? to12h(p.time) : '—'}</span>
            <span>${p.title}</span>
          </div>`;
        }).join('')
      : '<p class="bulk-hint">Enter activities, one per line. Format: <code>Day 6 8:15am Shinkansen to Kyoto</code></p>';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const lines = textarea.value.split('\n').filter(l => l.trim());
    const parsed = lines.map(parseBulkLine).filter(Boolean);
    let added = 0;

    parsed.forEach(p => {
      if (!p.dayNum || p.dayNum < 1 || p.dayNum > trip.days.length) return;
      const dayIdx = p.dayNum - 1;
      const item = { id: generateId(), type: p.type, title: p.title, notes: '', status: p.time ? 'tentative' : 'wishlist' };
      if (p.time) {
        item.time = p.time;
        item.ampm = null;
        addScheduleItem(dayIdx, item);
      } else {
        item.time = null;
        item.ampm = null;
        addWishlistItem(dayIdx, item);
      }
      added++;
    });

    modal.classList.remove('open');
    form.reset();
    preview.innerHTML = '';
    if (added > 0) {
      renderDayList(getActiveFilter());
      showToast(`Added ${added} activit${added > 1 ? 'ies' : 'y'}`);
    }
  });
}

function parseBulkLine(line) {
  line = line.trim();
  if (!line) return null;
  let dayNum = null, time = null;

  const dayMatch = line.match(/^(?:day\s+)?(\d{1,2})\b[,:\s]*/i);
  if (dayMatch) {
    const n = parseInt(dayMatch[1]);
    if (n >= 1 && n <= 30) { dayNum = n; line = line.slice(dayMatch[0].length).trim(); }
  }

  const timeMatch = line.match(/^(\d{1,2}):?(\d{2})?\s*(am|pm)?\b[,:\s]*/i);
  if (timeMatch) {
    let h = parseInt(timeMatch[1]);
    const m = parseInt(timeMatch[2] || '0');
    const ampm = (timeMatch[3] || '').toLowerCase();
    if (ampm === 'pm' && h < 12) h += 12;
    if (ampm === 'am' && h === 12) h = 0;
    if (h >= 0 && h < 24) { time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; line = line.slice(timeMatch[0].length).trim(); }
  }

  const title = line.trim();
  if (!title) return null;
  return { dayNum, time, title, type: detectType(title) };
}

// ===================================================================
//  Q&A ENGINE
// ===================================================================

function initAsk() {
  const fab = $('#ask-fab');
  const panel = $('#ask-panel');
  const closeBtn = $('#ask-panel-close');
  const askForm = $('#ask-form');
  const askInput = $('#ask-input');
  const body = $('#ask-panel-body');
  if (!fab || !panel) return;

  function openAsk() {
    panel.classList.add('open');
    fab.classList.add('hidden');
    setTimeout(() => askInput?.focus(), 300);
  }

  function closeAsk() {
    panel.classList.remove('open');
    fab.classList.remove('hidden');
  }

  fab.addEventListener('click', openAsk);
  closeBtn?.addEventListener('click', closeAsk);

  // All .ask-trigger buttons (hero, sticky nav, mobile nav)
  $$('.ask-trigger').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openAsk();
    });
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('open')) closeAsk();
  });

  // Form submit — chat bubble style
  if (askForm) {
    askForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = askInput.value.trim();
      if (!q) return;

      // Add question bubble
      const qBubble = document.createElement('div');
      qBubble.className = 'ask-bubble ask-bubble-q';
      qBubble.textContent = q;
      body.appendChild(qBubble);

      // Get answer
      const answer = answerQuestion(q);
      const aBubble = document.createElement('div');
      aBubble.className = 'ask-bubble ask-bubble-a';
      aBubble.textContent = answer;
      body.appendChild(aBubble);

      // Scroll to bottom
      body.scrollTop = body.scrollHeight;
      askInput.value = '';
    });
  }
}

function answerQuestion(raw) {
  const q = raw.toLowerCase().trim();
  if (!q) return 'Ask me about places, travel days, flexible time, hotels, or suggestions.';

  if (q.match(/how many|how long|number of/)) {
    const placeKey = findPlace(q);
    if (placeKey) {
      const place = trip.places[placeKey];
      const placeDays = trip.days.filter(d => d.placeKey === placeKey);
      const routeStops = trip.route.filter(r => r.key === placeKey);
      const totalNights = routeStops.reduce((sum, r) => sum + r.nights, 0);
      return `You have ${placeDays.length} day${placeDays.length > 1 ? 's' : ''} and ${totalNights} night${totalNights > 1 ? 's' : ''} in ${place.name}.`;
    }
    return `The trip is ${trip.days.length} days total. Ask about a specific place for details.`;
  }

  const dayMatch = q.match(/(?:day|#)\s*(\d+)/);
  if (dayMatch) {
    const dayNum = parseInt(dayMatch[1]);
    const day = trip.days.find(d => d.dayNum === dayNum);
    if (day) {
      const place = trip.places[day.placeKey];
      const hotel = day.stay?.hotel || 'In transit';
      return `Day ${dayNum} (${fmtDate.format(parseDate(day.date))}): ${day.title} in ${place.name}. Hotel: ${hotel}.`;
    }
    return `Day ${dayNum} doesn't exist. The trip is days 1–${trip.days.length}.`;
  }

  if (q.includes('hotel') || q.includes('stay') || q.includes('where')) {
    return trip.days.filter(d => d.stay?.hotel).map(d => `${fmtDate.format(parseDate(d.date))}: ${d.stay.hotel}`).join(' | ') || 'No hotel info.';
  }

  if (q.includes('cost') || q.includes('budget') || q.includes('price')) {
    return trip.bookings
      .filter(b => b.cost)
      .map(b => `${b.title}: ${b.cost}`)
      .join(' | ') || 'No cost info found.';
  }

  return 'Try: "how many days in Kyoto?", "what hotel?", "day 5", or "costs"';
}

function findPlace(q) {
  const entries = Object.entries(trip.places);
  for (const [key, place] of entries) {
    if (key === 'transit' || key === 'home') continue;
    if (q.includes(key) || q.includes(place.name.toLowerCase())) return key;
  }
  return null;
}

// ===================================================================
//  STICKY NAV & MOBILE NAV
// ===================================================================

function initStickyNav() {
  // Jump straight to the inbox: a slow scroll lands short if the page grows on the way
  $('#inbox-alert')?.addEventListener('click', e => {
    e.preventDefault();
    $('#inbox-section').scrollIntoView({ behavior: 'instant', block: 'start' });
  });

  const toTop = $('#to-top');
  if (toTop) {
    const toggle = () => { toTop.hidden = window.scrollY < 500; };
    window.addEventListener('scroll', toggle, { passive: true });
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    toggle();
  }

  const hero = $('#top');
  const stickyNav = $('#sticky-nav');
  if (!hero || !stickyNav) return;

  const observer = new IntersectionObserver(([entry]) => {
    stickyNav.classList.toggle('visible', !entry.isIntersecting);
  }, { threshold: 0, rootMargin: '-60px 0px 0px 0px' });
  observer.observe(hero);

  const sections = ['route', 'itinerary', 'bookings'];
  const snavLinks = stickyNav.querySelectorAll('.snav-link:not(.ask-trigger)');

  function updateActive() {
    let current = sections[0];
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 120) current = id;
    }
    snavLinks.forEach(link => link.classList.toggle('active', link.dataset.section === current));
  }

  let st;
  window.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(updateActive, 60); }, { passive: true });
}

function updateMobileNav() {
  const sections = ['route', 'itinerary', 'bookings'];
  let current = 'route';
  for (const id of sections) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= 120) current = id;
  }
  $$('.mnav-item:not(.ask-trigger)').forEach((item) => item.classList.toggle('active', item.dataset.section === current));
}

// ===================================================================
//  NOTIFICATIONS
// ===================================================================

async function initNotifications() {
  const notifyBtn    = $('#notify-btn');
  const notifyStatus = $('#notify-status');
  if (!notifyBtn) return;

  const pushSupported = 'Notification' in window && 'PushManager' in window && 'serviceWorker' in navigator;

  // Helper: complete the subscribe flow once permission is granted
  async function activatePush() {
    const reg = await registerServiceWorker();
    if (!reg) {
      if (notifyStatus) notifyStatus.textContent = 'Service worker unavailable.';
      return false;
    }
    const sub = await getOrCreatePushSubscription(reg);
    if (!sub) {
      if (notifyStatus) notifyStatus.textContent = 'Push subscription failed.';
      return false;
    }
    await sendSubscriptionToWorker(sub);
    return true;
  }

  // If already granted, silently re-register subscription (handles reinstalls / new devices)
  if (pushSupported && Notification.permission === 'granted') {
    notifyBtn.textContent = 'Enabled';
    notifyBtn.disabled = true;
    if (notifyStatus) notifyStatus.textContent = 'Push notifications are active.';
    activatePush(); // fire and forget — just keeps subscription fresh
    return;
  }

  if (!pushSupported) {
    notifyBtn.style.display = 'none';
    if (notifyStatus) notifyStatus.textContent = 'Push notifications are not supported by this browser.';
    return;
  }

  // Already blocked from a previous session — surface guidance immediately
  if (Notification.permission === 'denied') {
    notifyBtn.textContent = '🔕 Blocked';
    if (notifyStatus) notifyStatus.textContent = 'Enable notifications for this site in your browser settings.';
    return;
  }

  notifyBtn.addEventListener('click', async () => {
    // If already blocked, guide the user to browser settings instead of re-requesting
    if (Notification.permission === 'denied') {
      if (notifyStatus) notifyStatus.textContent = 'Notifications are blocked — enable them in your browser settings for this site, then try again.';
      return;
    }

    const perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      if (notifyStatus) notifyStatus.textContent = 'Permission not granted — tap Allow when the browser asks.';
      return;
    }
    const ok = await activatePush();
    if (ok) {
      if (notifyStatus) notifyStatus.textContent = "You'll get a notification whenever a new booking arrives.";
      notifyBtn.textContent = '🔔 Enabled';
      notifyBtn.disabled = true;
    }
  });
}

// ===================================================================
//  EDIT MODE
// ===================================================================

function initEditMode() {
  // Wire toggle buttons (sticky nav + hero)
  $$('.edit-mode-btn').forEach(btn => {
    btn.addEventListener('click', handleEditModeBtnClick);
  });
  renderEditModeBtn();

  // PIN modal submit
  const modal   = $('#edit-pin-modal');
  const form    = modal?.querySelector('.epm-form');
  const input   = modal?.querySelector('.epm-input');
  const cancelBtn = modal?.querySelector('.epm-cancel');

  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const val = input?.value.trim();
    if (!val) return;
    closeEditPinModal();
    await unlockWithToken(val);
  });

  cancelBtn?.addEventListener('click', closeEditPinModal);
  modal?.addEventListener('click', e => { if (e.target === modal) closeEditPinModal(); });
}

// Check the token by reading. On success, replace the local copy with the server's.
async function unlockWithToken(token) {
  try {
    const res = await fetch(`${WORKER_URL}/api/trip/${TRIP_ID}/data`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (res.status === 401) return showToast('Wrong password');
    if (!res.ok) return showToast('Could not load the trip from the server');
    const data = await res.json();
    const edits = data._userEdits || {};
    delete data._userEdits;
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
    localStorage.setItem(EDITS_KEY, JSON.stringify(edits));
    localStorage.setItem(WRITE_TOKEN_KEY, token);
    location.reload();
  } catch {
    showToast('Could not reach the server');
  }
}

// ===================================================================
//  EXPORT / IMPORT UI
// ===================================================================

function initExportImport() {
  // Bind all export buttons (hero, sticky nav)
  $$('.export-trigger').forEach(btn => btn.addEventListener('click', exportTrip));
  // Bind all import file inputs (hero, sticky nav)
  $$('.import-trigger').forEach(input => {
    input.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) importTrip(file);
    });
  });
}

// ===================================================================
//  TOAST NOTIFICATIONS
// ===================================================================

function showToast(msg) {
  const existing = $('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 2500);
}

function showUndoToast(msg, undoFn) {
  const existing = $('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast toast-undo';
  toast.innerHTML = `<span>${msg}</span><button class="toast-undo-btn">Undo</button>`;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));

  let undone = false;
  toast.querySelector('.toast-undo-btn').addEventListener('click', () => {
    undone = true;
    undoFn();
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  });

  setTimeout(() => {
    if (!undone) {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }
  }, 5000);
}

// Toast with a single action button (e.g. "Mark done") — stays for 8s
function showActionToast(msg, actionLabel, actionFn) {
  const existing = $('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast toast-undo';
  toast.innerHTML = `<span>${escHtml(msg)}</span><button class="toast-undo-btn">${escHtml(actionLabel)}</button>`;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  let acted = false;
  toast.querySelector('.toast-undo-btn').addEventListener('click', () => {
    acted = true;
    actionFn();
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  });
  setTimeout(() => {
    if (!acted) { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }
  }, 8000);
}

// ===================================================================
//  HERO
// ===================================================================

function renderHero() {
  const m = trip.meta || {};
  const cities = [...new Set((trip.route || []).map(r => r.city))];
  const fmt = d => parseDate(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  const set = (sel, text) => { const el = $(sel); if (el && text) el.textContent = text; };
  document.title = `${m.name} ${String(m.startDate).slice(0, 4)} — Raahi`;
  set('.hero-eyebrow', m.season);
  set('.hero-title', m.name);
  set('.hero-route', cities.join(' · '));
  set('.hero-dates', `${fmt(m.startDate)} – ${fmt(m.endDate)} · ${trip.days.length} days · ${m.travelers || 1} traveler${(m.travelers || 1) > 1 ? 's' : ''}`);
  set('.site-footer > span', `Raahi · ${m.name} ${String(m.startDate).slice(0, 4)}`);
  set('.ask-panel-hint', `Try: "How many days in ${cities[0] || 'town'}?", "What hotel?", "Day 5", or "costs"`);
  const bg = $('.trip-hero-bg');
  if (bg && TRIP_ID !== 'japan-2026') {
    const img = Object.entries(trip.places)
      .find(([key, p]) => p.img && key !== 'home' && key !== 'transit')?.[1].img
      // The stored picture is a small thumbnail, too blurry for a full-width header
      ?.replace('/330px-', '/1280px-');
    bg.style.backgroundImage = img ? `url("${img.replace(/"/g, '%22')}")` : 'linear-gradient(135deg, #1a1a2e, #44406b)';
    bg.setAttribute('aria-label', m.name);
  }
}

// ===================================================================
//  INIT
// ===================================================================

async function init() {
  // ── Stale-while-revalidate loading ───────────────────────────────────────
  // 1. Render immediately from localStorage (fast, no network wait)
  // 2. Fetch KV in the background; if it's newer, swap in and re-render
  //
  // This means every browser always sees the latest data within one page
  // load cycle, without blocking the initial render on network latency.

  const local      = loadTrip();
  const localEdits = loadEdits();

  // Phase 1 — render from localStorage (or trip.json cold start)
  if (local) {
    trip      = local;
    userEdits = localEdits;
  } else {
    // Cold start — no localStorage, must fetch before first render
    const remote = await fetchRemoteTrip();
    if (remote) {
      trip      = remote.trip;
      userEdits = remote.userEdits || {};
    } else if (TRIP_ID !== 'japan-2026') {
      document.body.innerHTML = '<div style="padding:40px;text-align:center"><h2>Trip not available</h2><p>Unlock your trips on the <a href="index.html">home page</a>, then open this one again.</p></div>';
      return;
    } else {
      try {
        const res = await fetch('./trip.json');
        trip = await res.json();
      } catch {
        document.body.innerHTML = '<div style="padding:40px;text-align:center"><h2>Failed to load trip data</h2><p>Could not fetch trip.json</p></div>';
        return;
      }
      userEdits = {};
    }
  }

  saveLocal(); // persist initial state to localStorage

  // Migrate bookings from old details-array format to structured schema
  if (trip.bookings?.length && trip.bookings[0].details && !trip.bookings[0].category) {
    trip.bookings = trip.bookings.map(b => {
      const detailMap = {};
      (b.details || []).forEach(([k, v]) => { detailMap[k] = v; });

      const base = {
        icon: b.icon || 'hotel',
        title: b.title || '',
        colorKey: b.colorKey || 'transit',
        confirmation: detailMap['Confirmation'] || detailMap['Conf'] || '',
        cost: detailMap['Cost'] || detailMap['Points'] || '',
        notes: detailMap['Room'] || detailMap['Notes'] || '',
        url: b.url || '',
      };

      const typeLower = (b.type || '').toLowerCase();
      if (typeLower === 'flight') {
        return { ...base, category: 'flight', outbound: {}, inbound: {} };
      } else if (typeLower === 'rail' || typeLower === 'train') {
        return { ...base, category: 'rail', legs: [] };
      } else {
        return {
          ...base,
          category: 'hotel',
          checkIn: detailMap['Check-in'] || '',
          checkOut: detailMap['Check-out'] || '',
        };
      }
    });
    saveLocal();
  }

  // Migrate rail bookings from legs[] to flat fields
  if (trip.bookings?.length) {
    const expanded = [];
    trip.bookings.forEach(b => {
      if (b.category === 'rail' && b.legs?.length && !b.transitDate) {
        b.legs.forEach(leg => {
          const parts = (leg.route || '').split(/\s*→\s*/);
          expanded.push({
            category: 'rail', icon: 'train',
            title: leg.route || b.title,
            colorKey: b.colorKey || 'transit',
            confirmation: b.confirmation || '', cost: '', notes: '', url: '',
            transitDate: leg.date || '', transitTime: '',
            transitFrom: parts[0] || '', transitTo: parts[1] || '',
          });
        });
      } else {
        expanded.push(b);
      }
    });
    if (expanded.length !== trip.bookings.length) {
      trip.bookings = expanded;
      saveLocal();
    }
  }

  userEdits = loadEdits();

  // Migrate from v3 edits if present
  const v3Edits = TRIP_ID === 'japan-2026' && localStorage.getItem('raahi_v3_items');
  if (v3Edits && !localStorage.getItem('raahi_v4_migrated')) {
    try {
      const old = JSON.parse(v3Edits);
      Object.entries(old).forEach(([idx, edits]) => {
        if (edits.added?.length) {
          ensureEdits(parseInt(idx));
          edits.added.forEach(item => {
            if (item.time) {
              userEdits[parseInt(idx)].addedSchedule.push(item);
            } else {
              userEdits[parseInt(idx)].addedWishlist.push(item);
            }
          });
        }
      });
      saveEdits();
      localStorage.setItem('raahi_v4_migrated', '1');
    } catch {}
  }

  // Migration v2: remove hardcoded flight travel from day objects
  if ((trip.meta?.version || 1) < 2) {
    trip.days.forEach(d => { if (d.travel?.mode === 'flight') delete d.travel; });
    trip.meta.version = 2;
    saveLocal();
  }

  // Migration v3: remove all day.travel + logistical schedule items
  // (travel now comes from bookings cross-reference; no UI to delete day.travel manually)
  if ((trip.meta?.version || 1) < 3) {
    const LOGISTICAL = new Set(['flight', 'hotel', 'taxi', 'train', 'bus']);
    trip.days.forEach(d => {
      delete d.travel;
      if (d.schedule?.length) d.schedule = d.schedule.filter(it => !LOGISTICAL.has(it.type));
    });
    trip.meta.version = 3;
    saveLocal();
  }

  // Migration v4: auto-generate day titles as "<Place> Day N" (cumulative per place)
  if ((trip.meta?.version || 1) < 4) {
    const perPlaceN = {};
    trip.days.forEach(d => {
      perPlaceN[d.placeKey] = (perPlaceN[d.placeKey] || 0) + 1;
      d.title = defaultDayTitle(d.placeKey, perPlaceN[d.placeKey]);
    });
    trip.meta.version = 4;
    saveLocal();
  }

  // Migration v5: fix day numbering for places that appear more than once
  // (v4 titles used a run-reset counter — "Tokyo Day 1" on second visit instead of "Tokyo Day 5")
  if ((trip.meta?.version || 1) < 5) {
    const perPlaceN = {};
    trip.days.forEach(d => {
      perPlaceN[d.placeKey] = (perPlaceN[d.placeKey] || 0) + 1;
      d.title = defaultDayTitle(d.placeKey, perPlaceN[d.placeKey]);
    });
    trip.meta.version = 5;
    saveLocal();
  }

  // Migration v6 (superseded by v7 — intentionally left as no-op placeholder)
  if ((trip.meta?.version || 1) < 6) {
    trip.meta.version = 6;
    saveLocal();
  }

  // Migration v7: collapse duplicate trip.places entries that share the same name,
  // doing a best-of merge (keeps richest img / emoji / coords from all duplicates).
  // Re-runs over v6 data which may have incorrectly discarded the richer entry.
  if ((trip.meta?.version || 1) < 7) {
    const byName = {};
    for (const [key, p] of Object.entries(trip.places)) {
      const norm = p.name.trim().toLowerCase();
      (byName[norm] ??= []).push(key);
    }
    for (const keys of Object.values(byName)) {
      if (keys.length < 2) continue;
      const [keepKey, ...dropKeys] = keys;
      const keep = trip.places[keepKey];
      dropKeys.forEach(oldKey => {
        const drop = trip.places[oldKey];
        if (!drop) return;
        // Absorb any richer fields from the duplicate before deleting it
        if (!keep.img   && drop.img)                       keep.img   = drop.img;
        if (!keep.lat   && drop.lat)                       keep.lat   = drop.lat;
        if (!keep.lng   && drop.lng)                       keep.lng   = drop.lng;
        if (keep.emoji === '📍' && drop.emoji !== '📍')   keep.emoji = drop.emoji;
        trip.days.forEach(d     => { if (d.placeKey === oldKey) d.placeKey = keepKey; });
        trip.route.forEach(r    => { if (r.key      === oldKey) r.key      = keepKey; });
        trip.bookings.forEach(b => { if (b.colorKey === oldKey) b.colorKey = keepKey; });
        delete trip.places[oldKey];
      });
    }
    trip.meta.version = 7;
    saveLocal();
  }

  // Migration v8: remove orphaned trip.places entries — place keys that are
  // not referenced by any route stop, day, or booking. Safe to delete; they
  // only cause clutter in dropdowns. Preserve special keys (transit, home).
  if ((trip.meta?.version || 1) < 8) {
    const PROTECTED = new Set(['transit', 'home']);
    const usedKeys  = new Set([
      ...trip.route.map(r => r.key),
      ...trip.days.map(d => d.placeKey),
      ...trip.bookings.map(b => b.colorKey).filter(Boolean),
    ]);
    let pruned = false;
    for (const key of Object.keys(trip.places)) {
      if (!PROTECTED.has(key) && !usedKeys.has(key)) {
        console.log(`Migration v8: removing orphaned place "${trip.places[key].name}" (key: ${key})`);
        delete trip.places[key];
        pruned = true;
      }
    }
    trip.meta.version = 8;
    saveLocal();
  }

  // Migration v9: auto-generate check-in (3 pm) / check-out (noon) activity
  // entries for all existing hotel bookings that don't already have them.
  if ((trip.meta?.version || 1) < 9) {
    trip.bookings
      .filter(b => b.category === 'hotel' && b.id)
      .forEach(syncHotelActivities);
    trip.meta.version = 9;
    saveLocal();
  }

  // Migration v10: re-run for hotels that had id:null during v9 and were skipped.
  // syncHotelActivities now auto-assigns an id, and deduplication prevents duplicates.
  if ((trip.meta?.version || 1) < 10) {
    trip.bookings
      .filter(b => b.category === 'hotel')
      .forEach(syncHotelActivities);
    trip.meta.version = 10;
    saveLocal();
  }

  // Register service worker early so it's ready before the user hits "Enable notifications"
  registerServiceWorker(); // fire and forget

  // Apply edit / view-only mode
  applyEditModeClass();

  // Render everything
  renderHero();
  renderPlaces();
  renderRouteMap();
  renderFilterBar();
  renderDayList('all');
  renderBookingFilters();
  renderBookings();
  renderCountdown();
  initStickyNav();
  initBulkPaste();
  initAddPlaceModal();
  initAsk();
  initNotifications();
  initExportImport();
  initInbox();
  initEditMode();
  updateMobileNav();

  // Booking add button
  const addTopBtn = $('#booking-add-top');
  if (addTopBtn) addTopBtn.addEventListener('click', () => openNewBookingForm());

  // Panel close handlers
  const panel = $('#day-panel');
  if (panel) {
    panel.querySelector('.day-panel-close').addEventListener('click', closeDayPanel);
    panel.querySelector('.day-panel-backdrop').addEventListener('click', closeDayPanel);
  }

  // IEP close handlers
  $('#iep-backdrop')?.addEventListener('click', closeIEP);
  $('#iep-close')?.addEventListener('click', closeIEP);

  // Escape key for any open panel
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if ($('#iep-panel')?.classList.contains('open')) { closeIEP(); return; }
    const bp = $('#booking-panel');
    if (bp?.classList.contains('open')) { bp.classList.remove('open'); return; }
    if (panel?.classList.contains('open')) closeDayPanel();
  });

  // Mobile nav scroll update
  let scrollTimer;
  window.addEventListener('scroll', () => { clearTimeout(scrollTimer); scrollTimer = setTimeout(updateMobileNav, 60); }, { passive: true });

  // Periodic updates
  setInterval(() => { renderCountdown(); highlightToday(); }, 3600000);

  // Re-honour URL hash after all content has rendered (day-list expansion shifts layout)
  if (location.hash) {
    const target = document.querySelector(location.hash);
    if (target) target.scrollIntoView({ block: 'start' });
  }

  // Stamp version number in footer
  const verEl = $('#app-version');
  if (verEl) verEl.textContent = APP_VERSION;

  // Background: fetch Wikipedia thumbnails for any places still missing an image.
  // Runs silently after the page is live — no await, doesn't block anything.
  backfillPlaceImages();
  backfillPlaceCoords();
  if (isEditMode()) backfillDaySummaries();

  // Phase 2 — background KV check (stale-while-revalidate)
  // Pull if remote is newer; push (with fresh timestamp) if local is newer and we're in edit mode.
  // By doing both decisions inside the same fetch callback we eliminate the race condition
  // where an unconditional on-load push would overwrite a newer remote copy.
  if (local) {
    setSyncStatus('syncing');
    fetchRemoteTrip().then(remote => {
      if (!remote) {
        // Can't reach KV — if in edit mode, push anyway so our data isn't lost
        if (isEditMode()) {
          if (!trip.meta) trip.meta = {};
          trip.meta.savedAt = new Date().toISOString();
          saveLocal();
          localStorage.setItem(EDITS_KEY, JSON.stringify(userEdits));
          pushTripToWorkerNow();
        }
        setSyncStatus('offline');
        return;
      }
      const localTs  = local?.meta?.savedAt        || '';
      const remoteTs = remote.trip?.meta?.savedAt  || '';

      if (remoteTs > localTs) {
        // Remote is newer — pull it in and re-render.
        trip      = remote.trip;
        userEdits = remote.userEdits || userEdits;
        saveLocal();
        localStorage.setItem(EDITS_KEY, JSON.stringify(userEdits));
        renderPlaces(); renderRouteMap(); renderFilterBar();
        renderDayList('all'); applyDayDim(getActiveFilter());
        renderBookingFilters(); renderBookings();
        initInbox(); // refresh pending list — accepted bookings on another device clear the inbox here
        setSyncStatus('ok', trip.meta?.savedAt);
        showToast('✓ Synced latest changes');
      } else if (isEditMode()) {
        // Local is newer (or equal) and we're the editor — push with a fresh timestamp
        // so other devices know this copy is authoritative.
        if (!trip.meta) trip.meta = {};
        trip.meta.savedAt = new Date().toISOString();
        saveLocal();
        localStorage.setItem(EDITS_KEY, JSON.stringify(userEdits));
        pushTripToWorkerNow();
        setSyncStatus('ok', trip.meta?.savedAt);
      } else {
        setSyncStatus('ok', local.meta?.savedAt);
      }
    });
  }

  // Auto-sync when the page becomes visible again (switching back from another app on mobile)
  // Uses a cooldown so rapid tab switches don't hammer the worker.
  let _lastVisibilitySync = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    const now = Date.now();
    if (now - _lastVisibilitySync < 30_000) return; // 30s cooldown
    _lastVisibilitySync = now;
    setSyncStatus('syncing');
    fetchRemoteTrip().then(remote => {
      if (!remote) { setSyncStatus('offline'); return; }
      const localTs  = trip?.meta?.savedAt        || '';
      const remoteTs = remote.trip?.meta?.savedAt || '';
      if (remoteTs > localTs) {
        trip      = remote.trip;
        userEdits = remote.userEdits || userEdits;
        saveLocal();
        localStorage.setItem(EDITS_KEY, JSON.stringify(userEdits));
        renderPlaces(); renderRouteMap(); renderFilterBar();
        renderDayList('all'); applyDayDim(getActiveFilter());
        renderBookingFilters(); renderBookings();
        initInbox(); // also refresh pending — another device may have accepted/rejected
        setSyncStatus('ok', trip.meta?.savedAt);
        showToast('✓ Synced latest changes');
      } else {
        setSyncStatus('ok', trip?.meta?.savedAt);
      }
    });
  });
}

// ── Sync status indicator ─────────────────────────────────────────────────────

function setSyncStatus(state, savedAt) {
  const el = $('#sync-status');
  const states = {
    syncing: { icon: '↻', text: 'Syncing…',  cls: 'sync-busy'    },
    ok:      { icon: '✓', text: '',           cls: 'sync-ok'      },
    offline: { icon: '⚠', text: 'Offline',   cls: 'sync-offline' },
  };
  const s = states[state] || states.ok;
  let label = s.text;
  if (state === 'ok' && savedAt) {
    const mins = Math.round((Date.now() - new Date(savedAt).getTime()) / 60000);
    label = mins < 1 ? 'Just synced' : `Synced ${mins}m ago`;
  }
  // Desktop sticky nav indicator
  if (el) {
    el.className = `sync-status ${s.cls}`;
    el.innerHTML = `<span class="sync-icon">${s.icon}</span><span class="sync-label">${label}</span>`;
    el.title = savedAt ? `Last saved: ${new Date(savedAt).toLocaleTimeString()}` : '';
  }
  // Mobile bottom nav sync tab
  const mnavBtn = $('.mnav-sync');
  const mnavIcon = $('#mnav-sync-icon');
  const mnavLabel = $('#mnav-sync-label');
  if (mnavBtn) mnavBtn.className = `mnav-item mnav-sync ${s.cls}`;
  if (mnavIcon) mnavIcon.textContent = s.icon;
  if (mnavLabel) mnavLabel.textContent = state === 'syncing' ? 'Syncing' : 'Sync';
}

async function syncNow() {
  setSyncStatus('syncing');
  const remote = await fetchRemoteTrip();
  if (!remote) { setSyncStatus('offline'); showToast('Could not reach server'); return; }

  const localTs  = trip?.meta?.savedAt        || '';
  const remoteTs = remote.trip?.meta?.savedAt || '';

  if (remoteTs > localTs) {
    // Remote is newer — pull it in
    trip      = remote.trip;
    userEdits = remote.userEdits || userEdits;
    saveLocal();
    localStorage.setItem(EDITS_KEY, JSON.stringify(userEdits));
    renderPlaces(); renderRouteMap(); renderFilterBar();
    renderDayList('all'); applyDayDim(getActiveFilter());
    renderBookingFilters(); renderBookings();
    initInbox(); // refresh pending — another device may have accepted/rejected
    showToast('✓ Pulled latest changes');
  } else if (isEditMode()) {
    // Local is newer or equal — push immediately (not debounced)
    await pushTripToWorkerNow();
    showToast('✓ Pushed local changes');
  } else {
    showToast('Already up to date');
  }
  setSyncStatus('ok', trip?.meta?.savedAt);
}

function coordsLookValid(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0);
}

async function backfillPlaceCoords() {
  // Geocode places that are missing coords
  const toFix = Object.entries(trip.places).filter(
    ([k, p]) => k !== 'transit' && k !== 'home' && p.name && !coordsLookValid(p.lat, p.lng)
  );
  if (!toFix.length) return;
  let changed = false;
  for (const [key, place] of toFix) {
    const parsed = await geocodeBestResult(place.name, regionFor(key));
    if (parsed && coordsLookValid(parsed.lat, parsed.lng)) {
      place.lat = parsed.lat;
      place.lng = parsed.lng;
      changed = true;
      console.log(`Geocoded ${place.name}: ${parsed.lat}, ${parsed.lng}`);
    }
  }
  if (changed) {
    saveLocal();
    renderRouteMap();
  }
}

// Geocode a place name, preferring island/natural/peak results over
// administrative ones. For islands, the first Photon result is often
// the mainland admin district — we want the actual geographic feature.
async function geocodeBestResult(name, region) {
  const results = await searchNominatim(region ? `${name} ${region}` : name);
  if (!results.length) return null;

  // Prefer: island > peak/mountain > locality/city > anything else
  const rankOsmValue = v => {
    if (!v) return 99;
    if (v === 'island' || v === 'islet') return 0;
    if (v === 'peak' || v === 'volcano' || v === 'ridge') return 1;
    if (v === 'locality' || v === 'city' || v === 'town') return 2;
    return 5;
  };
  const ranked = [...results].sort((a, b) =>
    rankOsmValue(a.properties?.osm_value) - rankOsmValue(b.properties?.osm_value)
  );
  return parseNominatimResult(ranked[0]);
}

async function backfillPlaceImages() {
  const missing = Object.entries(trip.places)
    .filter(([key, p]) => key !== 'home' && key !== 'transit' && !p.img && p.name);
  if (!missing.length) return;
  let changed = false;
  for (const [key, place] of missing) {
    const thumb = await fetchWikiThumbnail(place.name, place.country);
    if (thumb) { place.img = thumb; changed = true; }
  }
  if (changed) {
    saveLocal();
    renderPlaces();
  }
}

init();
