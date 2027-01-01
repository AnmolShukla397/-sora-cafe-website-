const INTAKE_API = "https://sora-cafe-website-puce.vercel.app/api/website-intake";
let turnstileConfig;
let turnstileScript;
async function getSecurityToken() {
  if (!turnstileConfig) {
    const response = await fetch(INTAKE_API, { headers: { Accept: "application/json" } });
    const data = await response.json();
    if (!response.ok || !data.siteKey) throw new Error(data.error || "Secure ordering is still being set up.");
    turnstileConfig = data;
  }
  if (!window.turnstile) {
    if (!turnstileScript) turnstileScript = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true; script.defer = true; script.onload = resolve; script.onerror = () => reject(new Error("Security check did not load. Please try again."));
      document.head.append(script);
    });
    await turnstileScript;
  }
  const holder = document.createElement("div");
  holder.hidden = true; document.body.append(holder);
  return new Promise((resolve, reject) => {
    let widget;
    const finish = (fn, value) => { holder.remove(); fn(value); };
    widget = window.turnstile.render(holder, {
      sitekey: turnstileConfig.siteKey,
      size: "invisible",
      callback: token => finish(resolve, token),
      "error-callback": () => finish(reject, new Error("Security check failed. Please try again.")),
      "expired-callback": () => finish(reject, new Error("Security check expired. Please try again."))
    });
    window.turnstile.execute(widget);
  });
}
const MENU = {"Pizza": [["Queen Margherita", 179], ["Evergreen Bliss", 249], ["Pepper & Pepper", 249], ["Spicy Fire Feista", 269], ["Pesto Pizza", 249], ["Mushroom Mania", 299], ["Cheese Paradise", 349], ["Double Take", 399], ["Paneer Tikka Pizza", 399], ["God Father", 299]], "Gourmet": [["Bianca", 499], ["Cream'O Pesto", 399]], "Garlic Bread": [["Open Cheese Garlic Bread", 179], ["Corn Jalapeño Garlic Bread", 199], ["Paneer Tikka Garlic Bread", 249]], "Pasta": [["Arrabita", 249], ["Alfredo", 249], ["Pesto Pasta", 249], ["Rosey", 249], ["Aglio-E-Olio", 299]], "Sandwich": [["Cheese Chutney Sandwich", 99], ["Cheese Corn Mayo Sandwich", 99], ["Nutella Sandwich", 99], ["Raspberry Sandwich", 99], ["Paneer Tikka Sandwich", 149], ["Veg Club Sandwich", 149]], "Burger": [["Super Aloo Tikki Burger", 79], ["Mint Mayo Burger", 99], ["Corn & Jalapeño Burger", 129], ["Cheese Burst Burger", 129], ["Sora Special Burger", 149]], "Siders": [["Salted Fries", 99], ["Peri Peri Fries", 129], ["Tandoori Fries", 129], ["Lemon & Chilli Fries", 129], ["Salted Wedges", 129], ["Peri Peri Wedges", 129], ["Tandoori Wedges", 129], ["Lemon & Chilli Wedges", 129], ["Cheezling Chips", 149], ["Tandoori Chips", 149], ["Minty Chips", 149], ["Classic Nachos with Tangy Salsa", 149], ["Cheesy Nachos with Tangy Salsa", 199], ["SORA's Crunchy Affair", 299]], "Rice Bowls": [["Italian Rice Bowl", 249], ["Paneer Paprika Rice Bowl", 249], ["Burrito Rice Bowl", 349]], "Momos": [["Fried Veg Momo", 99], ["Fried Paneer Momo", 129], ["Fried Cheese Corn Momo", 149], ["Sigdi Veg Momo", 129], ["Sigdi Paneer Momo", 149], ["Sigdi Cheese Corn Momo", 179]], "Hummus": [["Falafal Nourish Bowl", 399], ["Trio Hummus with Lavash", 299]], "Maggi": [["Double Masala Maggi", 99], ["Punjabi Tadka Maggi", 129], ["Cheese Maggi", 149], ["Cheese Chilli Garlic Maggi", 149], ["Sora Special Maggi", 179]], "Rolls": [["Spring Rolls", 149], ["Cheese Cigar Rolls", 179], ["Jalapeno Poppers", 149]], "Add-ons": [["Extra Cheese (Pizza / Pasta / Sides)", 50], ["Extra Cheese (Burger / Sandwich / Maggi)", 30], ["Extra Dip / Sauce", 30]]};
// Dishes with a photo. Add more as "Dish name": "img/file.jpg"
const PHOTOS = {
  "Peri Peri Wedges": "img/peri-peri-wedges.jpg",
  "Tandoori Wedges": "img/tandoori-wedges.jpg",
  "Lemon & Chilli Wedges": "img/lemon-chilli-wedges.jpg",
  "Cheezling Chips": "img/cheezling-chips.jpg",
  "Salted Fries": "img/salted-fries.jpg",
  "Tandoori Fries": "img/tandoori-fries.jpg",
  "Lemon & Chilli Fries": "img/lemon-chilli-fries.jpg",
  "Salted Wedges": "img/salted-wedges.jpg",
  "Super Aloo Tikki Burger": "img/super-aloo-tikki-burger.jpg",
  "Mint Mayo Burger": "img/mint-mayo-burger.jpg",
  "Cheese Burst Burger": "img/cheese-burst-burger.jpg",
  "Sora Special Burger": "img/sora-special-burger.jpg",
  "Nutella Sandwich": "img/nutella-sandwich.jpg",
  "Raspberry Sandwich": "img/raspberry-sandwich.jpg",
  "Paneer Tikka Sandwich": "img/paneer-tikka-sandwich.jpg",
  "Veg Club Sandwich": "img/veg-club-sandwich.jpg",
  "Pesto Pasta": "img/pesto-pasta.jpg",
  "Aglio-E-Olio": "img/aglio-e-olio.jpg",
  "Cheese Chutney Sandwich": "img/cheese-chutney-sandwich.jpg",
  "Cheese Corn Mayo Sandwich": "img/cheese-corn-mayo-sandwich.jpg",
  "Corn Jalapeño Garlic Bread": "img/corn-jalapeno-garlic-bread.jpg",
  "Paneer Tikka Garlic Bread": "img/paneer-tikka-garlic-bread.jpg",
  "Arrabita": "img/arrabita.jpg",
  "Alfredo": "img/alfredo.jpg",
  "God Father": "img/god-father.jpg",
  "Bianca": "img/bianca.jpg",
  "Cream'O Pesto": "img/creamo-pesto.jpg",
  "Open Cheese Garlic Bread": "img/open-cheese-garlic-bread.jpg",
  "Pesto Pizza": "img/pesto-pizza.jpg",
  "Mushroom Mania": "img/mushroom-mania.jpg",
  "Cheese Paradise": "img/cheese-paradise.jpg",
  "Double Take": "img/double-take.jpg",
  "Queen Margherita": "img/queen-margherita.jpg",
  "Evergreen Bliss": "img/evergreen-bliss.jpg",
  "Pepper & Pepper": "img/pepper-pepper.jpg",
  "Spicy Fire Feista": "img/spicy-fire-feista.jpg",
  "Watermelon Mojito": "img/watermelon-mojito.jpg",
  "Strawberry Mojito": "img/strawberry-mojito.jpg",
  "Blue Lagoon": "img/blue-lagoon.jpg",
  "Peach Lemonade": "img/peach-lemonade.jpg",
  "Elderflower Cooler": "img/elderflower-cooler.jpg",
  "Mango Smoothie": "img/mango-smoothie.jpg",
  "Strawberry Smoothie": "img/strawberry-smoothie.jpg",
  "Classic Waffle with Maple": "img/classic-waffle-with-maple.jpg",
  "Nutella Waffle": "img/nutella-waffle.jpg",
  "Paneer Tikka Pizza": "img/pizza.jpg",
  "Rosey": "img/pasta.jpg",
  "Corn & Jalapeño Burger": "img/burger.jpg",
  "Peri Peri Fries": "img/fries.jpg",
  "Burrito Rice Bowl": "img/bowl.jpg",
  "Trio Hummus with Lavash": "img/hummus.jpg",
  "Cold Coffee": "img/coldcoffee.jpg",
  "Orange Coffee": "img/orange.jpg",
  "Virgin Mojito": "img/mojito.jpg",
  "Sizzling Brownie": "img/brownie.jpg",
  "Tandoori Chips": "img/tandoori-chips.jpg",
  "Minty Chips": "img/minty-chips.jpg",
  "Classic Nachos with Tangy Salsa": "img/classic-nachos-with-tangy-salsa.jpg",
  "Cheesy Nachos with Tangy Salsa": "img/cheesy-nachos-with-tangy-salsa.jpg",
  "SORA's Crunchy Affair": "img/soras-crunchy-affair.jpg",
  "Italian Rice Bowl": "img/italian-rice-bowl.jpg",
  "Paneer Paprika Rice Bowl": "img/paneer-paprika-rice-bowl.jpg",
  "Fried Veg Momo": "img/fried-veg-momo.jpg",
  "Fried Paneer Momo": "img/fried-paneer-momo.jpg",
  "Fried Cheese Corn Momo": "img/fried-cheese-corn-momo.jpg",
  "Sigdi Veg Momo": "img/sigdi-veg-momo.jpg",
  "Sigdi Paneer Momo": "img/sigdi-paneer-momo.jpg",
  "Sigdi Cheese Corn Momo": "img/sigdi-cheese-corn-momo.jpg",
  "Falafal Nourish Bowl": "img/falafal-nourish-bowl.jpg",
  "Double Masala Maggi": "img/double-masala-maggi.jpg",
  "Punjabi Tadka Maggi": "img/punjabi-tadka-maggi.jpg",
  "Cheese Maggi": "img/cheese-maggi.jpg",
  "Cheese Chilli Garlic Maggi": "img/cheese-chilli-garlic-maggi.jpg",
  "Sora Special Maggi": "img/sora-special-maggi.jpg",
  "Spring Rolls": "img/spring-rolls.jpg",
  "Cheese Cigar Rolls": "img/cheese-cigar-rolls.jpg",
  "Jalapeno Poppers": "img/jalapeno-poppers.jpg",
  "Extra Cheese (Pizza / Pasta / Sides)": "img/extra-cheese-pizza-pasta-sides.jpg",
  "Extra Cheese (Burger / Sandwich / Maggi)": "img/extra-cheese-burger-sandwich-maggi.jpg",
  "Extra Dip / Sauce": "img/extra-dip-sauce.jpg"
};
// No price yet: fill in the number to make the Add button appear
MENU["Drinks & dessert"] = [["Cold Coffee",0],["Orange Coffee",0],["Virgin Mojito",0],["Sizzling Brownie",0],["Watermelon Mojito", 0],["Strawberry Mojito", 0],["Blue Lagoon", 0],["Peach Lemonade", 0],["Elderflower Cooler", 0],["Mango Smoothie", 0],["Strawberry Smoothie", 0],["Classic Waffle with Maple", 0],["Nutella Waffle", 0]];

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = n => Math.max(0, Math.min(1, n));
const prices = Object.fromEntries(Object.values(MENU).flat());

const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cats = Object.keys(MENU);
const COVER = { Pizza: "img/pizza.jpg", Pasta: "img/pasta.jpg", Burger: "img/burger.jpg", Siders: "img/fries.jpg", "Rice Bowls": "img/bowl.jpg", Hummus: "img/hummus.jpg", "Drinks & dessert": "img/coldcoffee.jpg" };
const slug = n => n.normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Only real dish photos. A file in the "dishes" folder, such as dishes/queen-margherita.jpg, is picked up by itself
const pic = n => (PHOTOS[n] ? `<img src="${PHOTOS[n]}" alt="">` : `<span class="soon">Photo coming soon</span>`) +
  `<img src="dishes/${slug(n)}.jpg" alt="" onerror="this.remove()">`;
$("#flip").innerHTML = cats.map(c => {
  const first = MENU[c][0][0];
  return `<div class="page art"><div class="sheet"><div class="ph">${COVER[c] ? `<img src="${COVER[c]}" alt="">` : pic(first)}</div><p class="cap"><span>${c}</span></p></div></div>
  <div class="page menu"><div class="sheet"><h3>${c}</h3><ul>${MENU[c].map(([n, p]) => `<li data-n="${esc(n)}" tabindex="0"><span>${esc(n)}</span><i></i>${p ? `<b>₹${p}</b><button data-add="${esc(n)}" aria-label="Add ${esc(n)} to cart">+</button>` : "<b>Ask us</b>"}</li>`).join("")}</ul><figure class="pop" hidden></figure></div></div>`;
}).join("");
const pages = $$("#flip .page");
$("#tabs").innerHTML = cats.map((c, i) => `<button data-i="${i}">${c}<sup>${String(MENU[c].length).padStart(2, "0")}</sup></button>`).join("");
const mark = page => { $$("#tabs button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.i === Math.floor(page / 2))); };
let pf = null;
if (window.St) {
  pf = new St.PageFlip($("#flip"), { width: 460, height: 640, size: "stretch", minWidth: 260, maxWidth: 460, minHeight: 360, maxHeight: 640, usePortrait: true, drawShadow: true, maxShadowOpacity: .55, flippingTime: calm ? 1 : 1000, useMouseEvents: false });
  pf.loadFromHTML(pages);
  pf.on("flip", e => mark(e.data));
}
mark(0);
$$("#tabs button").forEach(b => b.onclick = () => { pf?.flip(b.dataset.i * 2); mark(b.dataset.i * 2); });
/* Turn the page: click the right half for the next page, the left half to go back (swipe and arrow keys work too) */
const book = $(".binding");
book.tabIndex = 0; book.setAttribute("aria-label", "Menu book. Click the right side or press the right arrow for the next page, left for the previous page.");
let down = null, swiped = false;
const turn = next => next ? pf?.flipNext() : pf?.flipPrev();
const rightHalf = e => { const r = book.getBoundingClientRect(); return e.clientX > r.left + r.width / 2; };
book.addEventListener("pointerdown", e => { down = e.clientX; swiped = false; });
book.addEventListener("pointerup", e => { const d = e.clientX - down; if (down !== null && Math.abs(d) > 50) { swiped = true; turn(d < 0); } down = null; });
book.addEventListener("pointermove", e => book.style.cursor = rightHalf(e) ? "e-resize" : "w-resize");
book.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); turn(e.key === "ArrowRight"); } });
function show(li) {
  const n = li.dataset.n, i = Math.floor(pages.indexOf(li.closest(".page")) / 2), left = pages[i * 2];
  li.parentElement.querySelectorAll("li").forEach(x => x.classList.toggle("sel", x === li));
  left.querySelector(".ph").innerHTML = pic(n);
  left.querySelector(".cap span").textContent = n;
}
$("#flip").onpointerover = $("#flip").onfocusin = e => { const li = e.target.closest("li"); if (li && e.pointerType !== "touch") show(li); };
book.onclick = e => {
  if (swiped || e.target.closest("button")) return;
  const open = e.target.closest(".pop"); if (open) { open.hidden = true; return; }
  const li = e.target.closest("li"); if (!li) return turn(rightHalf(e));
  show(li);
  if (pf?.getOrientation() === "portrait") {
    const pop = li.closest(".sheet").querySelector(".pop");
    pop.innerHTML = `${pic(li.dataset.n)}<figcaption>${esc(li.dataset.n)} (tap to close)</figcaption>`;
    pop.hidden = false;
  }
};

/* Footer logo made of particles: the pointer pushes them apart, they spring back */
const dust = $("#dust"), dx = dust.getContext("2d");
let dots = [], mouse = null, seen = false, width = 0;
function build() {
  const R = Math.min(2, devicePixelRatio);
  width = dust.clientWidth; dust.width = width * R; dust.height = width / 2.602 * R;
  const o = document.createElement("canvas"); o.width = dust.width; o.height = dust.height;
  const g = o.getContext("2d"), k = dust.width / 1975;
  g.setTransform(k, 0, 0, k, -68 * k, -61 * k);
  ["#sora-word", "#sora-tag"].forEach(id => g.fill(new Path2D($(id).getAttribute("d")), "evenodd"));
  const px = g.getImageData(0, 0, o.width, o.height).data, step = Math.max(2, Math.round((width < 600 ? 2.2 : 4) * R));
  dots = [];
  for (let y = 0; y < o.height; y += step) for (let x = 0; x < o.width; x += step) if (px[(y * o.width + x) * 4 + 3] > 120)
    dots.push({ tx: x, ty: y, x: calm ? x : Math.random() * o.width, y: calm ? y : Math.random() * o.height, vx: 0, vy: 0, r: step * .82 });
  paint();
}
function paint() {
  dx.clearRect(0, 0, dust.width, dust.height); dx.fillStyle = "#d9a55c";
  dots.forEach(p => dx.fillRect(p.x, p.y, p.r, p.r));
}
function swirl() {
  if (seen) {
    const reach = dust.width * .09;
    dots.forEach(p => {
      if (mouse) {
        const ax = p.x - mouse.x, ay = p.y - mouse.y, d = Math.hypot(ax, ay);
        if (d < reach && d) { const f = (1 - d / reach) * reach * .06; p.vx += (ax - ay * .6) / d * f; p.vy += (ay + ax * .6) / d * f; }
      }
      p.vx = (p.vx + (p.tx - p.x) * .038) * .84; p.vy = (p.vy + (p.ty - p.y) * .038) * .84;
      p.x += p.vx; p.y += p.vy;
    });
    paint();
  }
  requestAnimationFrame(swirl);
}
const aim = e => { const r = dust.getBoundingClientRect(), k = dust.width / r.width; mouse = { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; };
dust.onpointermove = dust.onpointerdown = aim;
dust.onpointerleave = dust.onpointerup = dust.onpointercancel = () => mouse = null;
new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(dust);
build(); addEventListener("resize", () => { if (dust.clientWidth !== width) build(); });
if (!calm) requestAnimationFrame(swirl);
/* Cart */
let cart = {};
try { cart = JSON.parse(localStorage.getItem("sora-cart2")) || {}; } catch {}
for (const n in cart) if (!prices[n]) delete cart[n];
const total = () => Object.entries(cart).reduce((s, [n, q]) => s + prices[n] * q, 0);
function render() {
  try { localStorage.setItem("sora-cart2", JSON.stringify(cart)); } catch {}
  const rows = Object.entries(cart), sub = total();
  $("#count").textContent = rows.reduce((s, [, q]) => s + q, 0);
  $("#lines").innerHTML = rows.length ? rows.map(([n, q]) => `<div class="line"><span>${n}</span><button data-q="-1" data-n="${n}" aria-label="One less ${n}">−</button>${q}<button data-q="1" data-n="${n}" aria-label="One more ${n}">+</button></div>`).join("") + `<p><strong>Order total ₹${sub}</strong></p>` : "<p>Your cart is empty. Add something from the menu.</p>";
  $("#checkout").hidden = !rows.length;
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.add) { cart[b.dataset.add] = (cart[b.dataset.add] || 0) + 1; render(); b.textContent = "✓"; setTimeout(() => b.textContent = "+", 800); }
  if (b.dataset.q) { const n = b.dataset.n; cart[n] += +b.dataset.q; if (!cart[n]) delete cart[n]; render(); }
});
$("#cartBtn").onclick = () => { render(); $("#cart").showModal(); };
$("#close").onclick = () => $("#cart").close();
$("#checkout").onsubmit = e => {
  e.preventDefault();
  const c = Object.fromEntries(new FormData(e.target));
  const button = $("#checkout button[type=submit]");
  button.disabled = true; button.textContent = "Sending…";
  getSecurityToken()
    .then(captchaToken => fetch(INTAKE_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "order", name: c.name, phone: c.phone, mode: c.mode, notes: c.notes, captchaToken, items: Object.entries(cart).map(([name, quantity]) => ({ name, quantity })) }) }))
    .then(async r => { const data = await r.json(); if (!r.ok) throw new Error(data.error || "Could not send your order."); return data; })
    .then(data => { cart = {}; render(); $("#lines").insertAdjacentHTML("beforeend", '<p class="success" role="status">Thanks! Order ' + data.orderNumber + ' was sent to SORA. The team will call to confirm.</p>'); e.target.reset(); })
    .catch(error => $("#lines").insertAdjacentHTML("beforeend", '<p class="error" role="alert">' + error.message + ' Please call <a href="tel:+916265577208">SORA</a>.</p>'))
    .finally(() => { button.disabled = false; button.textContent = "Place order"; });
};
function bookingDateForTime(time) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date()).map(part => [part.type, part.value]));
  const date = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
  const [hour, minute] = time.split(":").map(Number);
  const current = Number(parts.hour) * 60 + Number(parts.minute);
  const selected = hour * 60 + minute;
  const isAfterMidnightSlot = selected <= 180;
  const isAfterMidnightNow = current < 180;
  if (isAfterMidnightSlot ? (!isAfterMidnightNow || selected <= current) : (current >= 720 && selected <= current)) {
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return date.toISOString().slice(0, 10) + `T${time}:00+05:30`;
}

const bookingTimeInput = $("#bookingTime");
const timeTrigger = $("#timeTrigger");
const timeSlots = $("#timeSlots");
const timeSelected = $("#timeSelected");
timeSlots.addEventListener("wheel", event => {
  if (event.ctrlKey || timeSlots.scrollHeight <= timeSlots.clientHeight) return;
  event.preventDefault();
  const factor = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? timeSlots.clientHeight : 1;
  timeSlots.scrollTop += event.deltaY * factor;
}, { passive: false });
const bookingTimes = [];
for (let hour = 12; hour <= 23; hour++) bookingTimes.push(hour, hour + 0.5);
for (let hour = 0; hour < 3; hour++) bookingTimes.push(hour, hour + 0.5);
bookingTimes.push(3);
bookingTimes.forEach(value => {
  const minutes = value % 1 ? "30" : "00";
  const hour = Math.floor(value);
  const labelHour = hour === 0 || hour === 12 ? 12 : hour > 12 ? hour - 12 : hour;
  const meridiem = hour < 12 ? "a.m." : "p.m.";
  const choice = document.createElement("button");
  choice.className = "time-slot";
  choice.type = "button";
  choice.setAttribute("aria-pressed", "false");
  choice.dataset.time = `${String(hour).padStart(2, "0")}:${minutes}`;
  choice.innerHTML = `${labelHour}:${minutes} <small>${meridiem}</small>`;
  timeSlots.append(choice);
});
timeTrigger.addEventListener("click", () => {
  const opening = timeSlots.hidden;
  timeSlots.hidden = !opening;
  timeTrigger.setAttribute("aria-expanded", String(opening));
  if (opening) $("#timeError").textContent = "";
});
timeSlots.addEventListener("click", e => {
  const choice = e.target.closest("[data-time]");
  if (!choice) return;
  bookingTimeInput.value = choice.dataset.time;
  $$("#timeSlots [data-time]").forEach(button => button.setAttribute("aria-pressed", String(button === choice)));
  timeSelected.textContent = choice.textContent.trim().replace(/\s+/g, " ");
  timeSlots.hidden = true;
  timeTrigger.setAttribute("aria-expanded", "false");
  timeTrigger.focus();
  $("#timeError").textContent = "";
});
$("#book").addEventListener("reset", () => {
  bookingTimeInput.value = "";
  timeSelected.textContent = "Choose a time";
  timeSlots.hidden = true;
  timeTrigger.setAttribute("aria-expanded", "false");
  $$("#timeSlots [data-time]").forEach(button => button.setAttribute("aria-pressed", "false"));
  $("#timeError").textContent = "";
});

$("#book").onsubmit = e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  if (!d.time) {
    $("#timeError").textContent = "Select a time for your booking.";
    timeSlots.hidden = false;
    timeTrigger.setAttribute("aria-expanded", "true");
    $("#timeSlots [data-time]").focus();
    return;
  }
  const button = $("#book button[type=submit]");
  button.disabled = true; button.textContent = "Sending…";
  getSecurityToken()
    .then(captchaToken => fetch(INTAKE_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "booking", name: d.name, phone: d.phone, when: bookingDateForTime(d.time), guests: d.guests, captchaToken }) }))
    .then(async r => { const data = await r.json(); if (!r.ok) throw new Error(data.error || "Could not send your booking request."); return data; })
    .then(() => { $("#bookMsg").textContent = "Thanks! Your booking request was sent to SORA. The team will call to confirm."; e.target.reset(); })
    .catch(error => { $("#bookMsg").textContent = error.message + " Please call SORA to book."; })
    .finally(() => { button.disabled = false; button.textContent = "Request table"; });
};
render();

/* Clock and open status (IST) */
function clock() {
  const t = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
  $("#clock").textContent = "Indore " + t;
  $("#status").innerHTML = `<em>${t >= "12:00" || t < "03:00" ? "Open now" : "Closed now"}</em>`;
}
clock(); setInterval(clock, 15000);

/* Loader */
let pct = 0;
const load = setInterval(() => { pct = Math.min(100, pct + (calm ? 100 : 3)); $("#pct").textContent = String(pct).padStart(3, "0") + "%"; if (pct === 100) { clearInterval(load); $("#loader").classList.add("done"); } }, 30);

/* Scroll: the cup travels down the page, words light up, day slides sideways */
const mani = $("#mani");
mani.innerHTML = mani.textContent.split(" ").map(w => `<span>${w}</span>`).join(" ");
const box = $(".cups"), draw = makeCup(box);
const progress = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
// Cup path: [scroll position, x, y (share of screen), size, turn (radians), tilt (radians)]
let path = [];
function measure() {
  const H = innerHeight, m = innerWidth <= 700, top = id => $(id).getBoundingClientRect().top + scrollY, PI = Math.PI;
  const x = d => m ? .9 : d, z = d => m ? .2 : d;
  const end = document.documentElement.scrollHeight - H, foot = $("footer h2").getBoundingClientRect();
  path = [
    [0, .5, m ? .52 : .57, m ? 1.15 : 1, 0, .17],
    [top("#manifesto") - H * .1, x(.87), .52, z(.36), PI * .9, .3],
    [top("#day"), m ? .15 : .12, .88, z(.25), PI * 2, .45],
    [top("#day") + $("#day").offsetHeight - H, .9, .88, z(.25), PI * 2.4, .45],
    [top("#menu") - H * .1, m ? .5 : .935, m ? 32 / H : .45, m ? .17 : .22, PI * 3, 1.5],
    [top("#community") - H * (m ? .45 : .7), m ? .5 : .935, m ? 32 / H : .66, m ? .17 : .22, PI * 3.5, 1.2],
    [top("#community") - H * .2, x(.86), .5, z(.5), PI * 4, .35],
    [top("#visit"), x(.89), .34, z(.32), PI * 5, .25],
    [end, m ? .8 : .74, clamp(Math.max(.14, (foot.top + scrollY - end + foot.height / 2) / H)), m ? .28 : .3, PI * 6, 1.45]
  ];
  path.forEach((p, i) => { if (i) p[0] = Math.max(p[0], path[i - 1][0] + 1); });
}
// Smooth curve through the stops (monotone cubic), so the cup never stops dead or jumps at one
function at(s) {
  let i = 0; while (i < path.length - 2 && s > path[i + 1][0]) i++;
  const a = path[i], b = path[i + 1], h = b[0] - a[0], t = clamp((s - a[0]) / h), t2 = t * t, t3 = t2 * t;
  const slope = (j, k) => (path[j + 1][k] - path[j][k]) / (path[j + 1][0] - path[j][0]);
  const tan = (j, k) => { if (!j || j === path.length - 1) return 0; const p = slope(j - 1, k), n = slope(j, k); return p * n > 0 ? 2 * p * n / (p + n) : 0; };
  return [1, 2, 3, 4, 5].map(k => (2*t3 - 3*t2 + 1) * a[k] + (t3 - 2*t2 + t) * h * tan(i, k) + (-2*t3 + 3*t2) * b[k] + (t3 - t2) * h * tan(i + 1, k));
}
let cur, day = 0, last = scrollY, lean = 0, then = 0;
function place([x, y, size, yaw, pitch], time, sway) {
  const w = box.offsetWidth;
  box.style.transform = `translate3d(${x * innerWidth - w / 2}px,${y * innerHeight - w / 2}px,0) scale(${size}) rotate(${sway}deg)`;
  draw?.(yaw, pitch, time);
}
const lenis = !calm && window.Lenis ? new Lenis({ anchors: true, lerp: .09 }) : null;
function frame(time) {
  lenis?.raf(time);
  const ease = 1 - Math.exp(-Math.min(50, time - then) / 110); then = time;
  const s = scrollY, goal = at(s);
  cur ??= goal; cur = cur.map((v, k) => v + (goal[k] - v) * ease);
  lean += (Math.max(-12, Math.min(12, (s - last) * .35)) - lean) * ease * .6; last = s;
  const float = Math.sin(time / 900) * .008;
  place([cur[0], cur[1] + float, cur[2], cur[3], cur[4]], time, lean);
  $("#hero").style.setProperty("--p", clamp(s / innerHeight));
  day += (progress($("#day")) - day) * ease;
  const track = $("#track");
  track.style.transform = `translate3d(${-day * Math.max(0, track.scrollWidth - innerWidth)}px,0,0)`;
  $$("#index span").forEach((e, n) => e.classList.toggle("lit", n === Math.round(day * 3)));
  const lit = (innerHeight * .85 - mani.getBoundingClientRect().top) / (innerHeight * .6);
  [...mani.children].forEach((e, n, all) => e.classList.toggle("lit", n / all.length < lit));
  requestAnimationFrame(frame);
}
measure();
new ResizeObserver(() => measure()).observe(document.body);
addEventListener("resize", measure);
if (!calm) requestAnimationFrame(frame);
else if (draw) { const still = () => draw(0, .17, 0); still(); setTimeout(still, 600); }
