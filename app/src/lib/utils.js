import {
  rooms, seasons, WEEKEND_FACTOR, mealPlans, rateTypes, extras as extrasList, EXTRA_GUEST, TOURIST_TAX, promoCodes, experiences,
} from "../data/hotel";

/* ---------- formatting & dates ---------- */

export const money = (n, digits = 0) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n || 0);
export const money2 = (n) => money(n, 2);

export const pad = (n) => String(n).padStart(2, "0");
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseIsoDate = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d, n) => {
  const c = typeof d === "string" ? parseIsoDate(d) : new Date(d);
  c.setDate(c.getDate() + n);
  return c;
};
export const addDaysIso = (iso, n) => isoDate(addDays(iso, n));
export const todayIso = () => isoDate(new Date());
export const daysBetween = (a, b) => Math.round((parseIsoDate(b) - parseIsoDate(a)) / 86400000);

export const fmtDate = (d, opts = { weekday: "short", day: "numeric", month: "short" }) =>
  new Intl.DateTimeFormat("en-GB", opts).format(typeof d === "string" ? parseIsoDate(d) : d);
export const fmtLong = (d) => fmtDate(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const fmtDateTime = (ts) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(ts));

/** Each night of a stay as ISO dates (check-in inclusive, check-out exclusive). */
export const stayNights = (checkIn, checkOut) => {
  const n = daysBetween(checkIn, checkOut);
  return Array.from({ length: Math.max(0, n) }, (_, i) => addDaysIso(checkIn, i));
};

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const code = (len = 6) => Array.from({ length: len }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");

/* ---------- pricing ---------- */

export const seasonOf = (iso) => seasons.find((s) => s.months.includes(parseIsoDate(iso).getMonth()));

/** Nightly room price for two guests, after season, weekend and admin overrides. */
export const nightlyPrice = (room, iso, overrides = {}) => {
  const base = overrides[room.id]?.base ?? room.base;
  const day = parseIsoDate(iso).getDay();
  const weekend = day === 5 || day === 6;
  return Math.round(base * seasonOf(iso).factor * (weekend ? WEEKEND_FACTOR : 1));
};

/* ---------- availability ---------- */

const seeded = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
};

/**
 * Rooms of a type still free on a night: inventory minus simulated occupancy
 * from other guests (busier in summer, at weekends and close to the date),
 * bookings stored on this device and nights blocked by staff.
 */
export const roomsLeft = (room, iso, state = {}) => {
  const { bookings = [], blocks = {}, overrides = {} } = state;
  if ((blocks[room.id] || []).includes(iso)) return 0;
  const inventory = overrides[room.id]?.inventory ?? room.inventory;
  const season = seasonOf(iso).factor;
  const day = parseIsoDate(iso).getDay();
  const pressure = (season - 0.7) * 0.9 + (day === 5 || day === 6 ? 0.15 : 0);
  const nearTerm = daysBetween(todayIso(), iso) < 21 ? 0.15 : 0;
  const occupied = Math.floor(inventory * Math.min(0.95, seeded(`${room.id}|${iso}`) * (pressure + nearTerm + 0.25)));
  const mine = bookings.filter(
    (b) => b.roomId === room.id && !["cancelled", "no-show"].includes(b.status) && b.checkIn <= iso && iso < b.checkOut
  ).length;
  return Math.max(0, inventory - occupied - mine);
};

export const stayAvailability = (room, checkIn, checkOut, state) => {
  const nights = stayNights(checkIn, checkOut);
  const left = nights.map((d) => roomsLeft(room, d, state));
  return { min: nights.length ? Math.min(...left) : 0, soldOutNights: nights.filter((_, i) => left[i] === 0) };
};

export const fitsGuests = (room, adults, children) =>
  adults <= room.maxAdults && adults + children <= room.maxGuests && !(room.adultsOnly && children > 0);

/* ---------- stay validation ---------- */

export const stayProblem = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return "Choose your dates.";
  if (checkIn < todayIso()) return "Check-in can't be in the past.";
  const n = daysBetween(checkIn, checkOut);
  if (n < 1) return "Check-out must be after check-in.";
  if (n > 30) return "For stays over 30 nights, please contact us.";
  const minStay = Math.max(...stayNights(checkIn, checkOut).map((d) => seasonOf(d).minStay || 1));
  if (n < minStay) return `A minimum stay of ${minStay} nights applies in peak season.`;
  return "";
};

/* ---------- quote ---------- */

export const applyPromo = (raw, { roomId, nights }) => {
  const c = (raw || "").trim().toUpperCase();
  const p = promoCodes[c];
  if (!p) return { ok: false, error: "That code isn't valid." };
  if (p.rooms && !p.rooms.includes(roomId)) return { ok: false, error: "This code is for a different room." };
  if (p.minNights && nights < p.minNights) return { ok: false, error: `This code needs at least ${p.minNights} nights.` };
  return { ok: true, code: c, ...p };
};

export function quote({ room, checkIn, checkOut, adults, children = 0, meal = "room", rate = "flex", extraIds = [], promo = null, overrides = {}, bookedOn = todayIso() }) {
  const nights = stayNights(checkIn, checkOut).map((date) => ({ date, price: nightlyPrice(room, date, overrides) }));
  const n = nights.length;
  const roomTotal = nights.reduce((s, x) => s + x.price, 0);
  const extraGuests = Math.max(0, adults + children - 2) * EXTRA_GUEST * n;
  const plan = mealPlans.find((m) => m.id === meal);
  const mealTotal = (plan.perAdult * adults + (plan.perAdult / 2) * children) * n;
  const subtotal = roomTotal + extraGuests + mealTotal;

  const discounts = [];
  const rateType = rateTypes.find((r) => r.id === rate);
  if (rateType.discount) discounts.push({ label: "Non-refundable rate", amount: subtotal * rateType.discount });
  if (n >= 5) discounts.push({ label: "Stay longer (5+ nights)", amount: subtotal * 0.1 });
  if (daysBetween(bookedOn, checkIn) >= 45) discounts.push({ label: "Early bird (45+ days)", amount: subtotal * 0.12 });
  if (promo) discounts.push({ label: promo.label, amount: subtotal * (promo.percent / 100) });
  // Combined discounts are capped at 35%.
  let discountTotal = discounts.reduce((s, d) => s + d.amount, 0);
  if (discountTotal > subtotal * 0.35) {
    const scale = (subtotal * 0.35) / discountTotal;
    discounts.forEach((d) => (d.amount *= scale));
    discountTotal = subtotal * 0.35;
  }

  const chosenExtras = extrasList
    .filter((e) => extraIds.includes(e.id))
    .map((e) => ({ ...e, total: e.unit === "person" ? e.price * adults : e.unit === "night" ? e.price * n : e.price }));
  const extrasTotal = chosenExtras.reduce((s, e) => s + e.total, 0);
  const tax = TOURIST_TAX * adults * n;
  const total = Math.round((subtotal - discountTotal + extrasTotal + tax) * 100) / 100;
  return { nights, n, roomTotal, extraGuests, mealTotal, subtotal, discounts, discountTotal, extras: chosenExtras, extrasTotal, tax, total, rateType, plan };
}

/** Cheapest nightly price across the next `days` days, for "from €…" labels. */
export const fromPrice = (room, overrides, days = 30) =>
  Math.min(...Array.from({ length: days }, (_, i) => nightlyPrice(room, addDaysIso(todayIso(), i), overrides)));

/* ---------- experiences ---------- */

export const experienceSpotsLeft = (exp, date, time, bookings = []) => {
  const base = Math.floor(exp.capacity * seeded(`${exp.id}|${date}|${time}`) * 0.6);
  const mine = bookings
    .filter((b) => b.experienceId === exp.id && b.date === date && b.time === time && b.status !== "cancelled")
    .reduce((s, b) => s + (exp.perGroup ? 1 : b.people), 0);
  return Math.max(0, exp.capacity - base - mine);
};

export const findExperience = (id) => experiences.find((e) => e.id === id);

/* ---------- validation ---------- */

export const validators = {
  required: (v) => (String(v || "").trim() ? "" : "This field is required."),
  name: (v) => (String(v || "").trim().length >= 2 ? "" : "Please enter your full name."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim()) ? "" : "Enter a valid email address."),
  phone: (v) => (/^\+?[\d\s().-]{8,20}$/.test(String(v || "").trim()) ? "" : "Enter a valid phone number, with country code."),
  card: (v) => {
    const digits = String(v || "").replace(/\s+/g, "");
    if (!/^\d{13,19}$/.test(digits)) return "Enter a valid card number.";
    let sum = 0;
    let dbl = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let n = Number(digits[i]);
      if (dbl) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
      dbl = !dbl;
    }
    return sum % 10 === 0 ? "" : "That card number doesn't look right.";
  },
  expiry: (v) => {
    const m = String(v || "").match(/^(\d{2})\s*\/\s*(\d{2})$/);
    if (!m) return "Use MM/YY.";
    const month = Number(m[1]);
    if (month < 1 || month > 12) return "Use MM/YY.";
    return new Date(2000 + Number(m[2]), month, 1) > new Date() ? "" : "This card has expired.";
  },
  cvc: (v) => (/^\d{3,4}$/.test(String(v || "")) ? "" : "3 or 4 digits."),
};

export const validate = (values, rules) => {
  const errors = {};
  for (const [field, fns] of Object.entries(rules)) {
    for (const fn of [].concat(fns)) {
      const msg = fn(values[field], values);
      if (msg) {
        errors[field] = msg;
        break;
      }
    }
  }
  return errors;
};

/* ---------- bookings ---------- */

export const BOOKING_STATUS = {
  confirmed: ["Confirmed", "green"],
  "checked-in": ["Checked in", "dark"],
  "checked-out": ["Checked out", "neutral"],
  cancelled: ["Cancelled", "coral"],
  "no-show": ["No-show", "coral"],
};

/** Flexible bookings can be cancelled for free until 48 hours before the 15:00 check-in. */
export const canCancelFree = (b, now = new Date()) => {
  if (b.rate !== "flex" || b.status !== "confirmed") return false;
  const arrival = parseIsoDate(b.checkIn);
  arrival.setHours(15, 0, 0, 0);
  return arrival - now > 48 * 3600 * 1000;
};

export const downloadIcs = (b, room) => {
  const f = (iso) => iso.replace(/-/g, "");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//RioRelax//Booking//EN", "BEGIN:VEVENT",
    `UID:${b.id}@riorelax`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
    `DTSTART;VALUE=DATE:${f(b.checkIn)}`, `DTEND;VALUE=DATE:${f(b.checkOut)}`,
    `SUMMARY:RioRelax, ${room.name}`, "LOCATION:Rruga Butrinti 41\\, Sarandë\\, Albania",
    `DESCRIPTION:Booking ${b.id}. Check-in from 15:00\\, check-out by 11:00.`, "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `riorelax-${b.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
};

export const allRooms = rooms;
