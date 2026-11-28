import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, CheckCircle2, CalendarPlus, Lock, Tag, Loader2, Printer, ChevronLeft } from "lucide-react";
import { Button, Choice, Field, PageHeader, Empty } from "../components/ui";
import { useStore, useToast, newBookingId } from "../store/store";
import { extras, findRoom, mealPlans, rateTypes } from "../data/hotel";
import { applyPromo, downloadIcs, fitsGuests, fmtDate, fmtLong, money, money2, quote, stayAvailability, stayProblem, validate, validators } from "../lib/utils";

const arrivalTimes = ["I don't know yet", "Before 12:00 (early check-in)", "12:00–15:00", "15:00–18:00", "18:00–21:00", "After 21:00"];

export function PriceBreakdown({ q, compact }) {
  return (
    <dl className="space-y-2 text-[15px]">
      {!compact &&
        q.nights.map((n) => (
          <div key={n.date} className="flex justify-between text-sm text-mist">
            <dt>{fmtDate(n.date)}</dt>
            <dd className="tabular-nums">{money(n.price)}</dd>
          </div>
        ))}
      <div className="flex justify-between"><dt>Room, {q.n} {q.n === 1 ? "night" : "nights"}</dt><dd className="tabular-nums">{money2(q.roomTotal)}</dd></div>
      {q.extraGuests > 0 && <div className="flex justify-between"><dt>Extra guests</dt><dd className="tabular-nums">{money2(q.extraGuests)}</dd></div>}
      {q.mealTotal > 0 && <div className="flex justify-between"><dt>{q.plan.label}</dt><dd className="tabular-nums">{money2(q.mealTotal)}</dd></div>}
      {q.discounts.map((d) => <div key={d.label} className="flex justify-between text-palm"><dt>{d.label}</dt><dd className="tabular-nums">−{money2(d.amount)}</dd></div>)}
      {q.extras.map((e) => <div key={e.id} className="flex justify-between"><dt>{e.label}</dt><dd className="tabular-nums">{money2(e.total)}</dd></div>)}
      <div className="flex justify-between text-mist"><dt>Tourist tax</dt><dd className="tabular-nums">{money2(q.tax)}</dd></div>
      <div className="flex items-baseline justify-between border-t border-deep/10 pt-3"><dt className="font-bold">Total</dt><dd className="font-display text-4xl tabular-nums">{money2(q.total)}</dd></div>
    </dl>
  );
}

export default function Book() {
  const { roomId } = useParams();
  const [params] = useSearchParams();
  const room = findRoom(roomId);
  const { state, dispatch, inventory } = useStore();
  const toast = useToast();
  const s = state.search;
  const p = state.profile;

  const [meal, setMeal] = useState(params.get("meal") || "bb");
  const [rate, setRate] = useState("flex");
  const [extraIds, setExtraIds] = useState([]);
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState(null);
  const [promoError, setPromoError] = useState("");
  const [form, setForm] = useState({
    name: p.name || "", email: p.email || "", phone: p.phone || "", country: p.country || "", arrival: arrivalTimes[0], requests: "",
    card: "", expiry: "", cvc: "", terms: false,
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const problem = stayProblem(s.checkIn, s.checkOut);
  const q = useMemo(
    () => (room && !problem ? quote({ room, ...s, meal, rate, extraIds, promo, overrides: state.overrides }) : null),
    [room, problem, s, meal, rate, extraIds, promo, state.overrides]
  );

  if (done) {
    return (
      <>
        <PageHeader eyebrow="Booking confirmed" title="Pack your swimsuit" image="./images/hero-lounger.webp" />
        <div className="container-x py-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card mx-auto max-w-2xl p-8 sm:p-12">
            <div className="text-center">
              <CheckCircle2 className="mx-auto text-palm" size={56} />
              <h2 className="mt-4 font-display text-4xl">See you in Sarandë, {done.guest.name.split(" ")[0]}</h2>
              <p className="mt-2 text-mist">Your confirmation is on its way to {done.guest.email}.</p>
            </div>
            <div className="mt-8 grid gap-4 rounded-2xl bg-sand p-6 sm:grid-cols-2">
              <p><span className="block text-xs font-bold uppercase tracking-widest text-mist">Booking number</span><span className="font-display text-3xl tracking-wider">{done.id}</span></p>
              <p><span className="block text-xs font-bold uppercase tracking-widest text-mist">Room</span>{room.name}</p>
              <p><span className="block text-xs font-bold uppercase tracking-widest text-mist">Arrive</span>{fmtLong(done.checkIn)}, from 15:00</p>
              <p><span className="block text-xs font-bold uppercase tracking-widest text-mist">Depart</span>{fmtLong(done.checkOut)}, by 11:00</p>
              <p><span className="block text-xs font-bold uppercase tracking-widest text-mist">Total</span>{money2(done.quote.total)}</p>
              <p><span className="block text-xs font-bold uppercase tracking-widest text-mist">Payment</span>{done.payment.paidNow ? `Paid by card •••• ${done.payment.last4}` : `Pay at the hotel · card •••• ${done.payment.last4} guarantees`}</p>
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button onClick={() => downloadIcs(done, room)}><CalendarPlus size={18} /> Add to calendar</Button>
              <Button to={`/booking/${done.id}`} variant="outline">Manage booking</Button>
              <Button to="/experiences" variant="ghost">Plan experiences</Button>
            </div>
          </motion.div>
        </div>
      </>
    );
  }

  if (!room) return <div className="container-x pb-16 pt-36"><Empty title="Room not found" action={<Button to="/rooms">See rooms</Button>} /></div>;

  const avail = problem ? null : stayAvailability(room, s.checkIn, s.checkOut, inventory);
  const blocker = problem || (!fitsGuests(room, s.adults, s.children) && "This room doesn't fit your party.") || (avail.min === 0 && "This room has just sold out for your dates.");
  const payNow = rate === "nonref";

  const set = (k) => (e) => {
    let v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    if (k === "card") v = v.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
    if (k === "expiry") v = v.replace(/\D/g, "").slice(0, 4).replace(/^(\d{2})(\d)/, "$1/$2");
    if (k === "cvc") v = v.replace(/\D/g, "").slice(0, 4);
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };

  const usePromo = () => {
    const r = applyPromo(promoInput, { roomId: room.id, nights: q?.n || 0 });
    if (!r.ok) {
      setPromo(null);
      return setPromoError(r.error);
    }
    setPromo(r);
    setPromoError("");
    toast(r.label);
  };

  const confirm = async (e) => {
    e.preventDefault();
    if (blocker) return;
    const errs = validate(form, {
      name: validators.name, email: validators.email, phone: validators.phone, country: validators.required,
      card: validators.card, expiry: validators.expiry, cvc: validators.cvc,
      terms: (v) => (v ? "" : "Please accept the booking conditions."),
    });
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please check the highlighted fields.", "error");
      document.querySelector("[aria-invalid='true']")?.focus();
      return;
    }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 1300));
    const booking = {
      id: newBookingId(),
      createdAt: Date.now(),
      roomId: room.id,
      roomName: room.name,
      checkIn: s.checkIn,
      checkOut: s.checkOut,
      adults: s.adults,
      children: s.children,
      meal,
      rate,
      extraIds,
      promo: promo ? { code: promo.code, label: promo.label, percent: promo.percent } : null,
      quote: { total: q.total, n: q.n, discountTotal: q.discountTotal },
      guest: { name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: form.phone.trim(), country: form.country.trim(), arrival: form.arrival, requests: form.requests.trim() },
      payment: { last4: form.card.replace(/\s/g, "").slice(-4), paidNow: payNow },
      status: "confirmed",
      log: [{ at: Date.now(), text: "Booked online" }],
    };
    dispatch({ type: "booking/create", booking });
    dispatch({ type: "profile/save", profile: { name: form.name, email: form.email, phone: form.phone, country: form.country } });
    setBusy(false);
    setDone(booking);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <PageHeader eyebrow="Secure booking" title={room.name} intro={`${fmtLong(s.checkIn)} → ${fmtLong(s.checkOut)}`} image={room.images[0]} />
      <form onSubmit={confirm} noValidate className="container-x grid gap-10 py-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0 space-y-8">
          <Link to={`/rooms/${room.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-sea"><ChevronLeft size={16} /> Change dates or room</Link>
          {blocker && <p className="rounded-2xl bg-coral/10 p-5 font-semibold text-coral">{blocker} <Link to="/rooms" className="underline">See other rooms</Link></p>}

          <section className="card p-6 sm:p-8">
            <h2 className="font-display text-3xl">1. Your stay</h2>
            <p className="mb-3 mt-6 text-sm font-bold">Meal plan</p>
            <div className="grid gap-2">
              {mealPlans.map((m) => (
                <Choice key={m.id} name="meal" checked={meal === m.id} onChange={() => setMeal(m.id)}>
                  <span><span className="block font-semibold">{m.label} {m.perAdult > 0 && <span className="font-normal text-mist">+{money(m.perAdult)} per adult / night</span>}</span><span className="block text-sm text-mist">{m.note}</span></span>
                </Choice>
              ))}
            </div>
            <p className="mb-3 mt-6 text-sm font-bold">Rate</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {rateTypes.map((r) => (
                <Choice key={r.id} name="rate" checked={rate === r.id} onChange={() => setRate(r.id)}>
                  <span><span className="block font-semibold">{r.label}</span><span className="block text-sm text-mist">{r.note}</span></span>
                </Choice>
              ))}
            </div>
            <p className="mb-3 mt-6 text-sm font-bold">Make it special</p>
            <div className="grid gap-2">
              {extras.map((x) => (
                <Choice key={x.id} type="checkbox" checked={extraIds.includes(x.id)} onChange={() => setExtraIds((cur) => (cur.includes(x.id) ? cur.filter((i) => i !== x.id) : [...cur, x.id]))}>
                  <span className="flex-1"><span className="block font-semibold">{x.label}</span>{x.note && <span className="block text-sm text-mist">{x.note}</span>}</span>
                  <span className="ml-auto pl-3 text-sm text-mist">{money(x.price)}{x.unit === "person" ? " pp" : x.unit === "night" ? " / night" : ""}</span>
                </Choice>
              ))}
            </div>
          </section>

          <section className="card p-6 sm:p-8">
            <h2 className="font-display text-3xl">2. Guest details</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} className="sm:col-span-2" />
              <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} />
              <Field label="Phone" type="tel" autoComplete="tel" placeholder="+44 7700 900123" value={form.phone} onChange={set("phone")} error={errors.phone} />
              <Field label="Country" autoComplete="country-name" value={form.country} onChange={set("country")} error={errors.country} />
              <Field as="select" label="Arrival time" value={form.arrival} onChange={set("arrival")}>
                {arrivalTimes.map((t) => <option key={t}>{t}</option>)}
              </Field>
              <Field as="textarea" label="Special requests" value={form.requests} onChange={set("requests")} placeholder="Celebrating something? Need a cot or a quiet room?" className="sm:col-span-2" maxLength={400} />
            </div>
          </section>

          <section className="card p-6 sm:p-8">
            <h2 className="font-display text-3xl">3. {payNow ? "Payment" : "Guarantee"}</h2>
            <p className="mt-2 text-mist">{payNow ? "Non-refundable rate: the full amount is charged now." : "Nothing is charged now. Your card only guarantees the booking; you pay at the hotel."}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_120px_100px]">
              <Field label="Card number" inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" value={form.card} onChange={set("card")} error={errors.card} />
              <Field label="Expiry" inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={form.expiry} onChange={set("expiry")} error={errors.expiry} />
              <Field label="CVC" inputMode="numeric" autoComplete="off" placeholder="123" value={form.cvc} onChange={set("cvc")} error={errors.cvc} />
            </div>
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-gold/15 px-4 py-3 text-sm"><Lock size={15} /> Demo booking: no card is charged and card details never leave your browser. Try 4242 4242 4242 4242.</p>
            <label className="mt-5 flex items-start gap-3 text-sm">
              <input type="checkbox" checked={form.terms} onChange={set("terms")} className="mt-0.5 h-4 w-4 accent-[#1D6A73]" />
              <span>I accept the booking conditions: {rate === "flex" ? "free cancellation until 48 hours before arrival, then the first night is charged." : "this rate is non-refundable and cannot be changed."}</span>
            </label>
            {errors.terms && <p className="mt-2 text-sm text-coral">{errors.terms}</p>}
          </section>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card overflow-hidden">
            <img src={room.images[0]} alt="" className="aspect-[16/8] w-full object-cover" />
            <div className="p-6 sm:p-8">
              <h2 className="font-display text-2xl">{room.name}</h2>
              <p className="text-sm text-mist">{fmtDate(s.checkIn)} → {fmtDate(s.checkOut)} · {s.adults} adults{s.children ? `, ${s.children} children` : ""}</p>
              {q && <div className="mt-5"><PriceBreakdown q={q} /></div>}
              <div className="mt-5 flex gap-2">
                <label className="relative flex-1">
                  <Tag size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mist" />
                  <input value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder="Promo code" aria-label="Promo code" className="h-11 w-full rounded-xl border border-deep/15 bg-white pl-9 pr-3 uppercase outline-none focus:border-sea" />
                </label>
                <Button type="button" variant="outline" size="sm" className="h-11" onClick={usePromo}>Apply</Button>
              </div>
              {promoError && <p className="mt-2 text-sm text-coral">{promoError}</p>}
              {promo && <p className="mt-2 flex items-center gap-1 text-sm font-semibold text-palm"><Check size={15} /> {promo.label}</p>}
              <p className="mt-2 text-xs text-mist">Try RIVIERA10, or HONEYMOON for the Honeymoon Suite.</p>
              <Button type="submit" size="lg" className="mt-6 w-full" disabled={busy || Boolean(blocker)}>
                {busy ? <><Loader2 size={18} className="animate-spin" /> Confirming…</> : payNow ? `Pay ${money2(q?.total || 0)} & book` : "Confirm booking"}
              </Button>
              <button type="button" onClick={() => window.print()} className="mt-3 flex w-full items-center justify-center gap-2 text-sm text-mist hover:text-deep"><Printer size={14} /> Print this quote</button>
            </div>
          </div>
        </aside>
      </form>
    </>
  );
}
