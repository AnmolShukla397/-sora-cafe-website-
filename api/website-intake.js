const { randomUUID } = require('node:crypto');

const PROJECT_ID = 'sora-831d9';
const API_KEY = process.env.FIREBASE_API_KEY || 'AIzaSyA2ONnShGJOFhgm0NGi0uV5HleJKp8qSCo';
const ALLOWED_ORIGINS = new Set([
  'https://sora-cafe-website-puce.vercel.app',
  'https://sora-cafe-website.vercel.app',
  'http://localhost:5500',
  'http://127.0.0.1:5500',
]);
const rateLimit = new Map();

function isAllowedOrigin(origin) {
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const url = new URL(origin);
    return url.protocol === 'https:' && /^sora-cafe-website-[a-z0-9-]+\.vercel\.app$/i.test(url.hostname);
  } catch {
    return false;
  }
}

function requestOrigin(req) {
  const origin = req.headers.origin;
  if (origin) return origin;
  const referer = req.headers.referer || req.headers.referrer;
  if (!referer) return '';
  try {
    return new URL(referer).origin;
  } catch {
    return '';
  }
}

function cleanText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function firestoreValue(value) {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(firestoreValue) } };
  if (typeof value === 'object') return { mapValue: { fields: Object.fromEntries(Object.entries(value).map(([key, item]) => [key, firestoreValue(item)])) } };
  return { stringValue: String(value) };
}

function decodeValue(value) {
  if (!value) return null;
  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return value.doubleValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(decodeValue);
  if ('mapValue' in value) return Object.fromEntries(Object.entries(value.mapValue.fields || {}).map(([key, item]) => [key, decodeValue(item)]));
  return null;
}

async function firestoreRequest(path, options = {}) {
  const url = new URL(`https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/${path}`);
  url.searchParams.set('key', API_KEY);
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error?.message || 'Firestore request failed');
  return data;
}

function normalizeName(value) {
  return value.normalize('NFKD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
}

module.exports = async function handler(req, res) {
  const origin = requestOrigin(req);
  if (!isAllowedOrigin(origin)) return res.status(403).json({ error: `Origin not allowed from ${origin || 'a missing Origin header'}.` });
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
    return res.status(204).end();
  }
  if (req.method === 'GET') {
    if (!process.env.TURNSTILE_SITE_KEY || !process.env.TURNSTILE_SECRET_KEY) return res.status(503).json({ error: 'Secure ordering is being set up.' });
    return res.status(200).json({ siteKey: process.env.TURNSTILE_SITE_KEY });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) return res.status(415).json({ error: 'Send a JSON request.' });
  if (!process.env.TURNSTILE_SECRET_KEY || !process.env.TURNSTILE_SITE_KEY) return res.status(503).json({ error: 'Secure ordering is being set up. Please call SORA for now.' });

  const clientIp = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  const nowMs = Date.now();
  const current = rateLimit.get(clientIp);
  if (current && current.resetAt > nowMs && current.count >= 12) return res.status(429).json({ error: 'Please wait a few minutes before trying again.' });
  rateLimit.set(clientIp, !current || current.resetAt <= nowMs ? { count: 1, resetAt: nowMs + 600000 } : { ...current, count: current.count + 1 });

  try {
    const body = req.body || {};
    const captchaToken = cleanText(body.captchaToken, 2048);
    if (!captchaToken) return res.status(403).json({ error: 'Complete the security check and try again.' });
    const verificationBody = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: captchaToken, remoteip: clientIp });
    const verificationResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: verificationBody });
    const verification = await verificationResponse.json();
    if (!verification.success || !isAllowedOrigin(`https://${verification.hostname}`)) return res.status(403).json({ error: 'Security check failed. Please try again.' });
    const name = cleanText(body.name, 80);
    const phone = cleanText(body.phone, 24);
    if (name.length < 2 || !/^[+\d][\d\s()-]{7,18}$/.test(phone)) return res.status(400).json({ error: 'Enter your name and a valid phone number.' });

    if (body.type === 'booking') {
      const requestedAt = new Date(cleanText(body.when, 40));
      const guests = Number(body.guests);
      if (Number.isNaN(requestedAt.getTime()) || requestedAt.getTime() < nowMs || !Number.isInteger(guests) || guests < 1 || guests > 20) {
        return res.status(400).json({ error: 'Check the booking date, time, and guest count.' });
      }
      const id = `web-booking-${nowMs}-${randomUUID().slice(0, 8)}`;
      const booking = { id, customer_name: name, customer_phone: phone, requested_at: requestedAt.toISOString(), guests, status: 'pending', source: 'website', created_at: new Date().toISOString() };
      await firestoreRequest(`website_bookings?documentId=${encodeURIComponent(id)}`, { method: 'POST', body: JSON.stringify({ fields: Object.fromEntries(Object.entries(booking).map(([key, value]) => [key, firestoreValue(value)])) }) });
      return res.status(201).json({ ok: true, reference: id });
    }

    if (body.type !== 'order') return res.status(400).json({ error: 'Unknown request type.' });
    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 30) return res.status(400).json({ error: 'Your cart is empty or has too many items.' });
    const orderType = body.mode === 'Delivery' ? 'delivery' : body.mode === 'Pickup' ? 'takeaway' : null;
    const notes = cleanText(body.notes, 500);
    if (!orderType || (orderType === 'delivery' && notes.length < 8)) return res.status(400).json({ error: orderType ? 'Add your delivery address.' : 'Choose pickup or delivery.' });

    const menuData = await firestoreRequest('menu_items?pageSize=1000');
    const menuItems = (menuData.documents || []).map((document) => ({ id: document.name.split('/').pop(), ...Object.fromEntries(Object.entries(document.fields || {}).map(([key, value]) => [key, decodeValue(value)])) })).filter((item) => item.is_available !== false);
    const items = body.items.map((requested) => {
      const itemName = cleanText(requested?.name, 100);
      const quantity = Number(requested?.quantity);
      const menuItem = menuItems.find((item) => normalizeName(String(item.name || '')) === normalizeName(itemName));
      if (!menuItem || !Number.isInteger(quantity) || quantity < 1 || quantity > 15) return null;
      const price = Number(menuItem.selling_price);
      if (!Number.isFinite(price) || price < 0) return null;
      return { id: `oi-${randomUUID().slice(0, 12)}`, menu_item_id: menuItem.id, item_name: String(menuItem.name), quantity, unit_price: price, line_total: Number((price * quantity).toFixed(2)), round_number: 1, added_at: new Date().toISOString(), inventory_deducted: false };
    });
    if (items.some((item) => !item)) return res.status(409).json({ error: 'A menu item or price changed. Please refresh the menu and try again.' });

    const gross = Number(items.reduce((sum, item) => sum + item.line_total, 0).toFixed(2));
    const createdAt = new Date();
    const id = `ord-web-${createdAt.getTime()}-${randomUUID().slice(0, 6)}`;
    const orderNumber = `WEB-${createdAt.getFullYear()}-${String(createdAt.getTime()).slice(-6)}`;
    const order = { id, order_number: orderNumber, channel: 'online', order_type: orderType, platform: 'direct', customer_name: name, customer_phone: phone, status: 'incoming', items, gross_amount: gross, discount_amount: 0, tax_amount: 0, net_amount: gross, payment_method: 'cash', notes: notes || null, created_by: 'SORA Website', created_at: createdAt.toISOString(), kot_tickets: [] };
    await firestoreRequest(`orders?documentId=${encodeURIComponent(id)}`, { method: 'POST', body: JSON.stringify({ fields: Object.fromEntries(Object.entries(order).map(([key, value]) => [key, firestoreValue(value)])) }) });
    return res.status(201).json({ ok: true, orderNumber });
  } catch (error) {
    console.error('Website intake failed:', error);
    return res.status(500).json({ error: 'We could not send that request. Please try again or call SORA.' });
  }
};
