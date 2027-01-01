/**
 * Raahi Worker — heyraahi.com
 *
 * Handles:
 *   email()  — receives forwarded booking confirmations, parses with Claude, stores in KV
 *   fetch()  — REST API for the Raahi app to read/accept/reject pending bookings
 *
 * KV schema:
 *   trips                         → JSON array of trip objects
 *   pending:{uuid}                → parsed booking awaiting review
 *   accepted:{tripId}:{uuid}      → confirmed booking
 */

import PostalMime from 'postal-mime';
import { EmailMessage } from 'cloudflare:email';

// ─── Email handler ────────────────────────────────────────────────────────────

export default {
  async email(message, env, ctx) {
    try {
      // Parse MIME
      const parser = new PostalMime();
      const email = await parser.parse(message.raw);

      const subject = email.subject || '(no subject)';
      let rawText   = email.text  || '';
      let htmlBody  = email.html  || '';

      // Log every MIME part for diagnostics
      const attSummary = (email.attachments || []).map(a =>
        `${a.mimeType}(${a.disposition || 'inline'},${a.content?.byteLength ?? '?'}B)`
      ).join(', ') || 'none';
      console.log(`MIME parts — text:${rawText.length}B html:${htmlBody.length}B attachments:[${attSummary}]`);

      // iPhone Yahoo Mail (and some other mobile clients) forward emails by attaching
      // the original as a nested message/rfc822 MIME part rather than quoting it inline.
      // The outer envelope has almost no text, so we must parse the nested part separately.
      const nestedMessages = (email.attachments || []).filter(a =>
        a.mimeType?.startsWith('message/')
      );
      if (nestedMessages.length > 0) {
        console.log(`Found ${nestedMessages.length} nested message attachment(s) — extracting forwarded content`);
        for (const att of nestedMessages) {
          try {
            const nestedParser = new PostalMime();
            const nested = await nestedParser.parse(att.content);
            console.log(`  nested: text:${nested.text?.length ?? 0}B html:${nested.html?.length ?? 0}B subject:"${nested.subject || ''}"`);
            if (nested.text?.trim())  rawText  = (rawText + '\n\n' + nested.text).trim();
            if (nested.html?.trim())  htmlBody  = htmlBody || nested.html;
          } catch (e) {
            console.warn('Failed to parse nested message attachment:', e.message);
          }
        }
      }

      // Detect corrupted plain text: Yahoo Mail on iPhone injects raw HTML/CSS
      // into the text/plain MIME part of forwarded emails. Signature: the text
      // part contains CSS class selectors like "#yiv0728448459 {margin:0}" —
      // totally useless for booking extraction. In this case always use HTML.
      const rawSample = rawText.slice(0, 2000);
      const hasCssJunk = /[#.][a-zA-Z][\w-]{4,}\s*\{/.test(rawSample)  // .class{ or #id{
                      || (rawSample.match(/\{[^}]{0,120}\}/g) || []).length > 8;

      const strippedHtml = stripHtml(htmlBody);
      let emailText, bodySource;
      if (!rawText.trim()) {
        emailText = strippedHtml; bodySource = 'html(no-text)';
      } else if (hasCssJunk) {
        // Plain text is corrupted with CSS — strip HTML instead
        emailText = strippedHtml; bodySource = 'html(css-junk-in-text)';
      } else if (strippedHtml.length > rawText.length * 1.5 && strippedHtml.length > 500) {
        emailText = strippedHtml; bodySource = 'html(richer)';
      } else {
        emailText = rawText; bodySource = 'text';
      }
      console.log(`Body: ${bodySource} (text=${rawText.length}B html=${htmlBody.length}B stripped=${strippedHtml.length}B)`);

      if (!emailText.trim()) {
        console.log('Empty email body — skipping');
        return;
      }

      // Log first 800 chars of extracted text for debugging parse failures
      console.log(`Email body preview:\n${emailText.slice(0, 800)}`);

      // Load trips for date-matching context
      const trips = await getTrips(env);

      // Parse with Claude
      const booking = await parseWithClaude(emailText, subject, trips, env);
      if (!booking) {
        console.warn('Claude could not extract a booking from:', subject);
        return;
      }
      if (!trips.some(t => t.id === booking.tripId)) booking.tripId = null;

      // Store as pending (with _debug info so we can diagnose without live logs)
      const parts = groupFlights(booking);
      for (const part of parts) {
        const id = crypto.randomUUID();
        await env.RAAHI_KV.put(
          `pending:${id}`,
          JSON.stringify({
            id,
            ...part,
            receivedAt: new Date().toISOString(),
            fromEmail:  message.from,
            subject,
            _debug: {
              mimeText:    rawText.length,
              mimeHtml:    htmlBody.length,
              attachments: attSummary,
              bodyUsed:    bodySource,
              bodyLen:     emailText.length,
              bodyPreview: emailText.slice(0, 600),
            },
          }),
          { expirationTtl: 60 * 60 * 24 * 30 } // auto-expire after 30 days
        );
      }

      console.log(`Stored ${parts.length} pending booking(s): ${booking.type} — ${booking.name}`);
      // Send Web Push notification to subscribed devices
      ctx.waitUntil(sendPushNotifications(env));

      // Send confirmation reply to sender
      try {
        await sendReply(message, parts, env);
        console.log('Reply sent to:', message.from);
      } catch(e) {
        console.error('Reply failed:', e.message, e.stack);
      }

    } catch (err) {
      console.error('email() handler error:', err);
    }
  },

  // ─── HTTP / REST API ───────────────────────────────────────────────────────

  // ─── Cron: daily digest of pending to-dos ──────────────────────────────────
  async scheduled(event, env, ctx) {
    ctx.waitUntil(sendTodoDigest(env));
  },

  async fetch(request, env) {
    const url  = new URL(request.url);
    const path = url.pathname;

    // Allow both heyraahi.com and the old GitHub Pages URL during transition
    const allowedOrigins = new Set([
      env.ALLOWED_ORIGIN || 'https://heyraahi.com',
      'https://pbalepur.github.io',
      'https://heyraahi.com',
    ]);
    const requestOrigin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin':  allowedOrigins.has(requestOrigin) ? requestOrigin : (env.ALLOWED_ORIGIN || 'https://heyraahi.com'),
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    // Every API route needs the token. With no token configured, refuse everything.
    const auth = request.headers.get('Authorization') || '';
    if (!env.WRITE_TOKEN || auth !== `Bearer ${env.WRITE_TOKEN}`) {
      return json({ error: 'Unauthorized' }, 401, cors);
    }

    try {
      // GET /api/pending
      if (path === '/api/pending' && request.method === 'GET') {
        const { keys } = await env.RAAHI_KV.list({ prefix: 'pending:' });
        const items = await Promise.all(keys.map(k => env.RAAHI_KV.get(k.name, 'json')));
        return json(items.filter(Boolean), 200, cors);
      }

      // DELETE /api/pending/:id  (reject)
      if (/^\/api\/pending\/[\w-]+$/.test(path) && request.method === 'DELETE') {
        const id = path.split('/').pop();
        await env.RAAHI_KV.delete(`pending:${id}`);
        return json({ ok: true }, 200, cors);
      }

      // POST /api/pending/:id/accept
      if (/^\/api\/pending\/[\w-]+\/accept$/.test(path) && request.method === 'POST') {
        const id      = path.split('/')[3];
        const booking = await env.RAAHI_KV.get(`pending:${id}`, 'json');
        if (!booking) return json({ error: 'Not found' }, 404, cors);

        const tripId = booking.tripId || 'japan-2026';
        await env.RAAHI_KV.put(
          `accepted:${tripId}:${id}`,
          JSON.stringify({ ...booking, acceptedAt: new Date().toISOString() })
        );
        await env.RAAHI_KV.delete(`pending:${id}`);
        return json({ ok: true, booking }, 200, cors);
      }

      // GET /api/accepted/:tripId
      if (/^\/api\/accepted\/[\w-]+$/.test(path) && request.method === 'GET') {
        const tripId      = path.split('/').pop();
        const { keys }    = await env.RAAHI_KV.list({ prefix: `accepted:${tripId}:` });
        const items       = await Promise.all(keys.map(k => env.RAAHI_KV.get(k.name, 'json')));
        return json(items.filter(Boolean), 200, cors);
      }

      // GET /api/trips
      if (path === '/api/trips' && request.method === 'GET') {
        return json(await getTrips(env), 200, cors);
      }

      // POST /api/parse  { text, tripId } — pasted confirmation, same parser as email
      if (path === '/api/parse' && request.method === 'POST') {
        const { text, tripId } = await request.json();
        if (!text?.trim()) return json({ error: 'Nothing to read' }, 400, cors);
        const trips   = await getTrips(env);
        const booking = await parseWithClaude(text.slice(0, 20000), '(pasted)', trips, env);
        if (!booking) return json({ error: 'No booking found in that text' }, 422, cors);
        const items = groupFlights(booking).map(part => ({
          id: crypto.randomUUID(), ...part,
          tripId: trips.some(t => t.id === tripId) ? tripId : null,
          receivedAt: new Date().toISOString(),
        }));
        for (const item of items) {
          await env.RAAHI_KV.put(`pending:${item.id}`, JSON.stringify(item), { expirationTtl: 60 * 60 * 24 * 30 });
        }
        const flights = items.reduce((n, i) => n + [i.outbound, i.inbound]
          .reduce((m, j) => m + (j?.segments?.length || (j?.departAirport ? 1 : 0)), 0), 0);
        return json({ ...items[0], count: flights }, 200, cors);
      }

      // POST /api/push/subscribe  (register a push subscription)
      if (path === '/api/push/subscribe' && request.method === 'POST') {
        const body = await request.json();
        // Body is the PushSubscription object directly: { endpoint, keys: { p256dh, auth } }
        if (!body?.endpoint) return json({ error: 'Invalid subscription' }, 400, cors);
        const subs = await getPushSubscriptions(env);
        if (!subs.some(s => s.endpoint === body.endpoint)) {
          subs.push(body);
          await env.RAAHI_KV.put('pushsubs', JSON.stringify(subs));
        }
        return json({ ok: true }, 200, cors);
      }

      // DELETE /api/push/subscribe  (unregister a push subscription)
      if (path === '/api/push/subscribe' && request.method === 'DELETE') {
        const body = await request.json();
        const subs = await getPushSubscriptions(env);
        const filtered = subs.filter(s => s.endpoint !== body?.endpoint);
        await env.RAAHI_KV.put('pushsubs', JSON.stringify(filtered));
        return json({ ok: true }, 200, cors);
      }

      // GET /api/push/message  (service worker fetches this to determine what to display)
      if (path === '/api/push/message' && request.method === 'GET') {
        const msg = await env.RAAHI_KV.get('push_message_latest', 'json');
        return json(msg || null, 200, cors);
      }

      // GET /api/trip/:id/data  (fetch full trip data)
      if (/^\/api\/trip\/[\w-]+\/data$/.test(path) && request.method === 'GET') {
        const tripId = path.split('/')[3];
        const data = await env.RAAHI_KV.get(`tripdata:${tripId}`, 'json');
        if (!data) return json({ error: 'Not found' }, 404, cors);
        return json(data, 200, cors);
      }

      // PUT /api/trip/:id/data  (save full trip data)
      if (/^\/api\/trip\/[\w-]+\/data$/.test(path) && request.method === 'PUT') {
        const tripId = path.split('/')[3];
        const body = await request.json();
        await env.RAAHI_KV.put(`tripdata:${tripId}`, JSON.stringify(body));
        await indexTrip(env, tripId, body);
        return json({ ok: true }, 200, cors);
      }

      // POST /api/trip/:id/summarize-day
      // Body: { date, weekday, place, hotel, travel, scheduleItems }
      // Returns: { summary: "..." }
      if (/^\/api\/trip\/[\w-]+\/summarize-day$/.test(path) && request.method === 'POST') {
        const body = await request.json();
        const summary = await summarizeDay(body, env);
        if (!summary) return json({ error: 'Could not generate summary' }, 500, cors);
        return json({ summary }, 200, cors);
      }

      return json({ error: 'Not found' }, 404, cors);

    } catch (err) {
      console.error('fetch() handler error:', err);
      return json({ error: 'Internal server error' }, 500, cors);
    }
  },
};

// ─── Claude parsing ───────────────────────────────────────────────────────────

async function parseWithClaude(emailText, subject, trips, env) {
  const tripsContext = trips
    .map(t => `- ${t.name} (id: ${t.id}): ${t.startDate} → ${t.endDate}${t.places?.length ? ` · ${t.places.join(', ')}` : ''}`)
    .join('\n');

  const prompt = `You are a travel booking confirmation parser. Extract booking details from the email below.

Known trips:
${tripsContext}

Return ONLY a valid JSON object — no markdown fences, no explanation.

The schema depends on the booking type:

FOR HOTELS:
{
  "type": "hotel",
  "name": "hotel name",
  "confirmationNumber": "confirmation/reservation number or null",
  "tripId": "matching trip id or null",
  "city": "city name only (e.g. 'Lisbon', 'Kyoto') — not the hotel name, not the country",
  "neighborhood": "district/ward/area within the city (e.g. Ginza, Naka-ku, Gion, Motomachi) or null — look in the address block for ward names ending in -ku or -cho",
  "address": "full street address — look for lines containing a building number, street/ward name, and postal code. Copy the address exactly as it appears, or null if not present",
  "room": "room type or number if mentioned (e.g. Deluxe King, Room 812) or null",
  "checkIn": "YYYY-MM-DD",
  "checkOut": "YYYY-MM-DD",
  "cost": numeric or null,
  "currency": "JPY/USD/EUR/etc or null",
  "notes": "any other useful extras (phone number, loyalty program, special requests) or null",
  "confidence": "high|medium|low"
}

FOR FLIGHTS:
{
  "type": "flight",
  "name": "airline name (e.g. United Airlines)",
  "confirmationNumber": "ref or null",
  "tripId": "matching trip id or null",
  "legs": [
    {
      "flight": "flight number (e.g. UA837)",
      "departAirport": "IATA code (e.g. SFO)",
      "arriveAirport": "IATA code (e.g. NRT)",
      "departDate": "YYYY-MM-DD",
      "departTime": "HH:MM (24h) or empty string",
      "arriveDate": "YYYY-MM-DD",
      "arriveTime": "HH:MM (24h) or empty string"
    }
  ],
  "cost": numeric or null,
  "currency": "USD/JPY/etc or null",
  "notes": "seat numbers, class, baggage allowance, etc or null",
  "confidence": "high|medium|low"
}

IMPORTANT for flights:
- legs = EVERY flight segment in the email, in the order flown. A connection is two legs (SFO to ORD, then ORD to BCN). Never merge or skip segments.
- departAirport and arriveAirport must NEVER be swapped — departAirport is where the plane LEAVES FROM
- Use IATA airport codes (3 letters). If unknown, use the city name.

FOR TRAINS / RAIL:
{
  "type": "train",
  "name": "train name or route (e.g. Shinkansen Tokyo → Kyoto)",
  "confirmationNumber": "ref or null",
  "tripId": "matching trip id or null",
  "transitDate": "YYYY-MM-DD",
  "transitTime": "HH:MM (24h) or empty string",
  "transitFrom": "origin city/station",
  "transitTo": "destination city/station",
  "cost": numeric or null,
  "currency": "JPY/USD/etc or null",
  "notes": "seat, car number, etc or null",
  "confidence": "high|medium|low"
}

FOR ACTIVITIES / RESTAURANTS / EVENTS:
{
  "type": "activity|restaurant|event",
  "name": "venue or activity name",
  "confirmationNumber": "reservation number or null",
  "tripId": "matching trip id or null",
  "city": "city or null",
  "neighborhood": "district or area (e.g. Ginza, Gion) or null",
  "address": "full street address or null",
  "activityDate": "YYYY-MM-DD",
  "activityTime": "HH:MM (24h) or null",
  "cost": numeric or null,
  "currency": "JPY/USD/etc or null",
  "notes": "party size, dress code, special notes or null",
  "confidence": "high|medium|low"
}

EXTRACTION TIPS:
- Hotel address: look for lines with building numbers (e.g. "6-36"), ward/district names (-ku, -cho, -machi), or postal codes (7xx-xxxx in Japan). Address is often near "Property Information", "Hotel Address", "Get Directions", or at the bottom before the legal footer.
- Neighborhood: often a ward name like "Naka-ku", "Shinjuku", "Ginza" found in or near the address.
- City (CRITICAL): use the hotel's PHYSICAL location city, NOT the corporate/sender/billing address. For hotel chains (Hilton, Marriott, IHG, etc.) the hotel name often contains the city — e.g. "Hilton Hiroshima" → city = "Hiroshima", "Marriott Kyoto" → city = "Kyoto". The hotel's property address city always overrides any Tokyo/corporate office city in the email footer.
- Do NOT leave address null if a street address appears anywhere in the email — scan the full text carefully.
- CheckOut date: if not stated explicitly, check for a date range ("Jun 19 - Jun 20"), a nights count ("2 nights" → checkOut = checkIn + 2 days), or a "departure date" field. Never leave checkOut null if there is any way to compute it.

Subject: ${subject}

Email body:
${emailText.slice(0, 20000)}`;

  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type':      'application/json',
      'x-api-key':         env.CLAUDE_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model:      'claude-haiku-4-5',
      max_tokens: 2500,
      messages:   [{ role: 'user', content: prompt }],
    }),
  });

  if (!resp.ok) {
    console.error('Claude API error:', resp.status, await resp.text());
    return null;
  }

  const result = await resp.json();
  const text   = result.content?.[0]?.text || '';

  // Log Claude's full raw response for diagnosing field extraction
  console.log('Claude raw response:', text.slice(0, 600));

  try {
    const match = text.match(/\{[\s\S]*\}/);
    const parsed = match ? JSON.parse(match[0]) : null;
    if (parsed) console.log(`Parsed: type=${parsed.type} name="${parsed.name}" city="${parsed.city}" neighborhood="${parsed.neighborhood}" address="${parsed.address}"`);
    return parsed;
  } catch (e) {
    console.error('Failed to parse Claude JSON:', text);
    return null;
  }
}

// Connecting segments become one journey (next flight leaves from the same airport
// within 24 hours). Journeys pair up as outbound + return, one booking per pair.
// Cost and notes cover the whole ticket, so they stay on the first booking.
function groupFlights(booking) {
  if (booking.type !== 'flight') return [booking];
  const { legs, outbound, inbound, ...rest } = booking;
  const all = (Array.isArray(legs) ? legs : [outbound, inbound])
    .filter(l => l?.departAirport || l?.departDate);
  if (!all.length) return [booking];

  const when = (date, time) => Date.parse(`${date}T${time || '00:00'}Z`);
  const groups = [];
  for (const leg of all) {
    const group = groups[groups.length - 1];
    const prev  = group?.[group.length - 1];
    // Both times are local to the connecting airport, so they compare directly
    const wait  = prev && when(leg.departDate, leg.departTime) - when(prev.arriveDate || prev.departDate, prev.arriveTime);
    const connects = prev && leg.departAirport === prev.arriveAirport && wait >= 0 && wait <= 24 * 3600 * 1000
      // A turn straight back to where the journey started is the return, not a connection
      && leg.arriveAirport !== group[0].departAirport;
    if (connects) group.push(leg); else groups.push([leg]);
  }

  const journeys = groups.map(segments => {
    if (segments.length === 1) return segments[0];
    const first = segments[0], last = segments[segments.length - 1];
    return {
      ...first,
      flight: segments.map(l => l.flight).filter(Boolean).join(' / '),
      arriveAirport: last.arriveAirport, arriveDate: last.arriveDate, arriveTime: last.arriveTime,
      segments,
    };
  });

  const parts = [];
  for (let i = 0; i < journeys.length; i += 2) {
    parts.push({ ...rest, outbound: journeys[i], inbound: journeys[i + 1] || {},
      cost: i ? null : rest.cost, notes: i ? null : rest.notes });
  }
  return parts;
}

// ─── Day summary generation ───────────────────────────────────────────────────

async function summarizeDay({ date, weekday, place, hotel, travel, scheduleItems }, env) {
  const itemLines = (scheduleItems || [])
    .map(i => `- ${i.time || i.ampm || ''}${i.time || i.ampm ? '  ' : ''}${i.title}`)
    .join('\n') || '(no scheduled activities)';

  const travelLine = travel ? `Travel: ${travel}` : '';
  const hotelLine  = hotel  ? `Overnight: ${hotel}` : '';

  const prompt = `You are writing a one-sentence preview for a day in a travel itinerary card.

STRICT RULE: Use ONLY the information listed below. Do NOT add any descriptive details about hotels, landmarks, scenery, or locations from your own knowledge. If something isn't in the schedule, don't mention it.

Day: ${weekday}, ${date}
Destination: ${place}
${travelLine}
${hotelLine}
Schedule:
${itemLines}

Write exactly ONE sentence (max 30 words) describing what happens this day based strictly on the schedule above. Lead with the most interesting activity. Skip bare check-in/check-out entries unless nothing else is scheduled. No invented details — just what's listed.`;

  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type':      'application/json',
      'x-api-key':         env.CLAUDE_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model:      'claude-haiku-4-5',
      max_tokens: 80,
      messages:   [{ role: 'user', content: prompt }],
    }),
  });

  if (!resp.ok) return null;
  const result = await resp.json();
  return (result.content?.[0]?.text || '').trim().replace(/^["']|["']$/g, '');
}

// ─── Reply email ─────────────────────────────────────────────────────────────

async function sendReply(inbound, parts, env) {
  const booking = parts[0];
  const typeLabel = {
    hotel: 'Hotel', flight: 'Flight', train: 'Train / Rail',
    restaurant: 'Restaurant', activity: 'Activity', other: 'Booking',
  }[booking.type] || 'Booking';

  // Build date/route lines per type
  const lines = [];
  if (booking.type === 'flight') {
    const journeys = parts.flatMap(p => [p.outbound, p.inbound]).filter(j => j?.departAirport || j?.departDate);
    for (const j of journeys) {
      const stops = j.segments ? ` (via ${j.segments.slice(1).map(l => l.departAirport).join(', ')})` : '';
      lines.push(`${j.departAirport || '?'} -> ${j.arriveAirport || '?'}${stops}   ${j.departDate || ''}`);
      for (const l of j.segments || [j]) {
        const t = l.departTime ? ` at ${l.departTime}` : '';
        const a = l.arriveTime ? `, arrives ${l.arriveTime}` : '';
        lines.push(`    ${l.flight || 'Flight'}  ${l.departAirport || '?'} -> ${l.arriveAirport || '?'}  ${l.departDate || ''}${t}${a}`);
      }
    }
  } else if (booking.type === 'train') {
    if (booking.transitDate) {
      const t = booking.transitTime ? ` at ${booking.transitTime}` : '';
      lines.push(`Route:  ${booking.transitFrom || '?'} -> ${booking.transitTo || '?'}   ${booking.transitDate}${t}`);
    }
  } else {
    if (booking.checkIn) {
      lines.push(`Dates:  ${booking.checkIn}${booking.checkOut ? ' -> ' + booking.checkOut : ''}`);
    }
  }

  if (booking.confirmationNumber) lines.push(`Ref:    ${booking.confirmationNumber}`);
  if (booking.neighborhood)       lines.push(`Area:   ${booking.neighborhood}`);
  if (booking.address)            lines.push(`Addr:   ${booking.address}`);
  if (booking.room)               lines.push(`Room:   ${booking.room}`);
  if (booking.cost)               lines.push(`Cost:   ${booking.currency || ''} ${booking.cost}`.trim());
  if (booking.notes)              lines.push(`Notes:  ${booking.notes}`);

  const lowConf = booking.confidence === 'low'
    ? '\nLow confidence parse -- please double-check the details in Raahi.'
    : '';

  const body = [
    `Raahi received your forwarded confirmation and parsed the following:`,
    ``,
    `Type:  ${typeLabel}`,
    `Name:  ${booking.name || '--'}`,
    ...(lines.length ? ['', ...lines] : []),
    ``,
    `Open Raahi to review and add it to your trip.`,
    lowConf,
    ``,
    `-- Raahi`,
  ].join('\n').replace(/\n{3,}/g, '\n\n');

  const subject = `[Raahi] Parsed: ${(booking.name || typeLabel).replace(/[^\x20-\x7E]/g, '')}`;

  const raw = [
    `From: Raahi <bookings@heyraahi.com>`,
    `To: ${inbound.from}`,
    `Subject: ${subject}`,
    `MIME-Version: 1.0`,
    `Content-Type: text/plain; charset=UTF-8`,
    ``,
    body,
  ].join('\r\n');

  // Use send_email binding (avoids dependency on Message-ID in forwarded emails)
  const reply = new EmailMessage('bookings@heyraahi.com', inbound.from, raw);
  await env.SEND_EMAIL.send(reply);
}

// ─── Web Push ─────────────────────────────────────────────────────────────────

async function getPushSubscriptions(env) {
  return (await env.RAAHI_KV.get('pushsubs', 'json')) || [];
}

async function sendPushNotifications(env, title, body) {
  if (!env.VAPID_PRIVATE_KEY_JWK || !env.VAPID_PUBLIC_KEY) return;
  const subs = await getPushSubscriptions(env);
  if (!subs.length) return;

  // Store notification content in KV so the service worker can fetch it
  if (title || body) {
    await env.RAAHI_KV.put('push_message_latest',
      JSON.stringify({ title: title || '📬 Raahi', body: body || '', ts: Date.now() }),
      { expirationTtl: 86400 }
    );
  }

  const results = await Promise.allSettled(subs.map(sub => sendPushToSub(sub, env)));

  // Remove expired/gone subscriptions (410 = gone, 404 = not found)
  const active = subs.filter((_, i) => results[i].value !== false);
  if (active.length !== subs.length) {
    await env.RAAHI_KV.put('pushsubs', JSON.stringify(active));
    console.log(`Removed ${subs.length - active.length} expired push subscription(s)`);
  }
}

async function sendPushToSub(subscription, env) {
  try {
    const jwt = await buildVapidJwt(subscription.endpoint, env);
    const res = await fetch(subscription.endpoint, {
      method:  'POST',
      headers: {
        'Authorization': `vapid t=${jwt},k=${env.VAPID_PUBLIC_KEY}`,
        'TTL':            '86400',
        'Content-Length': '0',
      },
    });
    if (res.status === 410 || res.status === 404) return false; // expired
    if (!res.ok) console.warn('Push failed:', res.status, subscription.endpoint);
    return true;
  } catch (e) {
    console.error('Push send error:', e.message);
    return true; // network error — keep subscription
  }
}

async function buildVapidJwt(endpoint, env) {
  const { protocol, hostname } = new URL(endpoint);
  const audience = `${protocol}//${hostname}`;
  const now      = Math.floor(Date.now() / 1000);

  const header  = toBase64url(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const payload = toBase64url(JSON.stringify({
    aud: audience,
    exp: now + 43200,   // 12 hours
    sub: env.VAPID_SUBJECT || 'mailto:bookings@heyraahi.com',
  }));
  const unsigned = `${header}.${payload}`;

  const key = await crypto.subtle.importKey(
    'jwk',
    JSON.parse(env.VAPID_PRIVATE_KEY_JWK),
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );

  const sigBuf = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    key,
    new TextEncoder().encode(unsigned)
  );

  return `${unsigned}.${bufToBase64url(new Uint8Array(sigBuf))}`;
}

function toBase64url(str) {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function bufToBase64url(buf) {
  let binary = '';
  for (const b of buf) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// ─── KV helpers ───────────────────────────────────────────────────────────────

async function getTrips(env) {
  const stored = await env.RAAHI_KV.get('trips', 'json') || [];
  const known  = new Set(stored.map(t => t.id));
  return [...stored, ...defaultTrips().filter(t => !known.has(t.id))];
}

// Keep the trip list in step with saved trip data.
async function indexTrip(env, id, data) {
  const meta = data?.meta;
  if (!meta?.startDate || !meta?.endDate) return;
  const cities = [...new Set((data.route || []).map(r => r.city))];
  const entry = {
    id,
    owner:     meta.owner || 'owner',
    name:      meta.name,
    season:    meta.season,
    startDate: meta.startDate,
    endDate:   meta.endDate,
    cities,
    places:    cities,
    img:       id === 'japan-2026' ? 'hero.jpg' : (Object.entries(data.places || {})
      .find(([key, p]) => p.img && key !== 'home' && key !== 'transit')?.[1].img || ''),
  };
  const stored = await env.RAAHI_KV.get('trips', 'json') || [];
  const old = stored.find(t => t.id === id);
  if (JSON.stringify(old) === JSON.stringify(entry)) return;
  await env.RAAHI_KV.put('trips', JSON.stringify([...stored.filter(t => t.id !== id), entry]));
}

function defaultTrips() {
  return [
    {
      id:        'japan-2026',
      name:      'Japan',
      startDate: '2026-06-09',
      endDate:   '2026-06-23',
      places:    ['Tokyo', 'Mt. Fuji', 'Kyoto', 'Kobe', 'Hiroshima'],
    },
  ];
}

// ─── Utilities ────────────────────────────────────────────────────────────────

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
  });
}

function stripHtml(html) {
  if (!html) return '';

  return html
    // ── Remove entire head section (CSS, meta, fonts — all noise) ──────────
    .replace(/<head[\s\S]*?<\/head>/gi, '')
    // ── Remove non-content blocks ───────────────────────────────────────────
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    // ── Remove base64 images (can be 100kB+, completely useless for parsing) ─
    .replace(/data:[^"';\s]+;base64,[A-Za-z0-9+/=]+/gi, '')
    // ── Block-level elements → newline so table cells / divs stay separate ──
    .replace(/<\/?(div|p|tr|li|h[1-6]|blockquote|section|article|header|footer|main)[^>]*>/gi, '\n')
    .replace(/<\/?(td|th)[^>]*>/gi, ' | ')
    .replace(/<br\s*\/?>/gi, '\n')
    // ── Strip remaining tags ────────────────────────────────────────────────
    .replace(/<[^>]+>/g, '')
    // ── Decode HTML entities (broad coverage for hotel email formats) ────────
    .replace(/&nbsp;|&#160;|&#xA0;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&bull;|&#8226;/gi, '•')
    .replace(/&mdash;|&#8212;/gi, '—')
    .replace(/&ndash;|&#8211;/gi, '–')
    .replace(/&thinsp;|&#8201;/gi, ' ')
    .replace(/&#(\d+);/g, (_, n) => { try { return String.fromCharCode(parseInt(n)); } catch { return ''; } })
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => { try { return String.fromCharCode(parseInt(h, 16)); } catch { return ''; } })
    // ── Clean up whitespace while preserving meaningful newlines ────────────
    .replace(/[ \t]+/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ─── Todo digest (cron) ───────────────────────────────────────────────────────

async function sendTodoDigest(env) {
  for (const t of await getTrips(env)) await sendTripDigest(env, t.id);
}

async function sendTripDigest(env, TRIP_ID) {
  const tripData = await env.RAAHI_KV.get(`tripdata:${TRIP_ID}`, 'json');
  if (!tripData) return;

  const todos = (tripData.bookings || []).filter(b => b.category === 'todo' && !b.completed);
  if (!todos.length) return;

  // Trip start date
  const firstDay = tripData.days?.[0]?.date;
  if (!firstDay) return;
  const tripStart  = new Date(firstDay + 'T00:00:00Z');
  const today      = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const daysUntil  = Math.ceil((tripStart - today) / 86400000);
  if (daysUntil < 0) return; // trip already started
  const tripName = tripData.meta?.name || TRIP_ID;

  // Send weekly (Monday) until 7 days out, then daily
  const isMonday = today.getUTCDay() === 1;
  if (daysUntil > 7 && !isMonday) return;

  // Group todos
  const todayStr   = today.toISOString().slice(0, 10);
  const weekStr    = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const overdue    = todos.filter(t => t.bookByDate && t.bookByDate < todayStr);
  const thisWeek   = todos.filter(t => t.bookByDate && t.bookByDate >= todayStr && t.bookByDate <= weekStr);
  const later      = todos.filter(t => !t.bookByDate || t.bookByDate > weekStr);

  const fmtDate = d => d ? new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
  const placeMap = {};
  Object.entries(tripData.places || {}).forEach(([k, v]) => { placeMap[k] = v.name || k; });

  const renderGroup = (label, items) => {
    if (!items.length) return '';
    return `\n${label}\n` + items.map(t => {
      const place = t.colorKey ? `[${placeMap[t.colorKey] || t.colorKey}] ` : '';
      const due   = t.bookByDate ? `  →  Book by ${fmtDate(t.bookByDate)}` : '';
      return `  • ${place}${t.title}${due}`;
    }).join('\n');
  };

  const freq    = daysUntil <= 7 ? 'Daily reminder' : 'Weekly reminder';
  const subject = `Raahi ${freq}: ${todos.length} booking${todos.length > 1 ? 's' : ''} pending — ${tripName} in ${daysUntil} day${daysUntil !== 1 ? 's' : ''}`;

  const body = [
    `${tripName} — ${todos.length} thing${todos.length > 1 ? 's' : ''} left to book (${daysUntil} days away)\n`,
    renderGroup('⚠️  OVERDUE — book immediately', overdue),
    renderGroup('⏰  THIS WEEK', thisWeek),
    renderGroup('📋  UPCOMING', later),
    '\n—\nView your trip at https://heyraahi.com',
  ].filter(Boolean).join('\n');

  // Send push notification (brief)
  const pushTitle = `✈️ ${tripName} in ${daysUntil} days — ${todos.length} still to book`;
  const pushBody  = todos.slice(0, 2).map(t => t.title).join(', ') + (todos.length > 2 ? ` +${todos.length - 2} more` : '');
  await sendPushNotifications(env, pushTitle, pushBody);

  // Send email digest to owner
  const ownerEmail = env.OWNER_EMAIL || 'pbalepur@yahoo.com';
  try {
    const msg = new EmailMessage('bookings@heyraahi.com', ownerEmail, subject);
    msg.setContent('text/plain', body);
    await env.SEND_EMAIL.send(msg);
    console.log(`Digest sent to ${ownerEmail}: ${todos.length} pending todos, ${daysUntil} days until trip`);
  } catch (e) {
    console.error('Digest email failed:', e.message);
  }
}
