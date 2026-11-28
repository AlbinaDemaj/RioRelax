import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Search, CalendarPlus, XCircle, Save, Printer, CalendarX, Sparkles } from "lucide-react";
import { Badge, Button, Choice, Empty, Field, PageHeader } from "../components/ui";
import { PriceBreakdown } from "./Book";
import { useStore, useToast } from "../store/store";
import { extras, findRoom, mealPlans, site } from "../data/hotel";
import {
  BOOKING_STATUS, addDaysIso, canCancelFree, downloadIcs, fmtDate, fmtDateTime, fmtLong, money2, quote, stayAvailability, stayProblem, todayIso,
} from "../lib/utils";
import { findExperience } from "../lib/utils";

function Lookup() {
  const { state } = useStore();
  const navigate = useNavigate();
  const [ref, setRef] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const find = (e) => {
    e.preventDefault();
    const id = ref.trim().toUpperCase().replace(/^(?!RR-)/, "RR-");
    const b = state.bookings.find((x) => x.id === id && x.guest.email === email.trim().toLowerCase());
    if (!b) return setError("We couldn't find a booking with that number and email on this device.");
    navigate(`/booking/${b.id}`);
  };
  return (
    <form onSubmit={find} noValidate className="card mx-auto max-w-lg p-8">
      <h2 className="font-display text-3xl">Find your booking</h2>
      <p className="mt-2 text-mist">Your booking number starts with RR- and is in your confirmation.</p>
      <div className="mt-6 space-y-4">
        <Field label="Booking number" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="RR-K7P2QX" />
        <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      {error && <p className="mt-4 text-sm text-coral">{error}</p>}
      <Button type="submit" className="mt-6 w-full"><Search size={16} /> Find booking</Button>
    </form>
  );
}

function Detail({ id }) {
  const { state, dispatch, inventory } = useStore();
  const toast = useToast();
  const b = state.bookings.find((x) => x.id === id);
  const room = b ? findRoom(b.roomId) : null;
  const [checkIn, setCheckIn] = useState(b?.checkIn);
  const [checkOut, setCheckOut] = useState(b?.checkOut);
  const [extraIds, setExtraIds] = useState(b?.extraIds || []);

  // Availability for the new dates must ignore this booking's own room.
  const others = useMemo(() => ({ ...inventory, bookings: inventory.bookings.filter((x) => x.id !== id) }), [inventory, id]);

  if (!b) {
    return <Empty icon={CalendarX} title={`No booking ${id}`} text="Bookings are stored on the device they were made from." action={<Button to="/booking">Search again</Button>} />;
  }

  const [label, tone] = BOOKING_STATUS[b.status];
  const active = b.status === "confirmed";
  const freeCancel = canCancelFree(b);
  const editable = active && b.rate === "flex" && freeCancel;
  const problem = stayProblem(checkIn, checkOut);
  const avail = problem ? null : stayAvailability(room, checkIn, checkOut, others);
  const params = { room, checkIn, checkOut, adults: b.adults, children: b.children, meal: b.meal, rate: b.rate, extraIds, overrides: state.overrides, bookedOn: new Date(b.createdAt).toISOString().slice(0, 10) };
  const promo = b.promo ? { label: b.promo.label, percent: b.promo.percent } : null;
  const q = problem ? null : quote({ ...params, promo });
  const changed = checkIn !== b.checkIn || checkOut !== b.checkOut || extraIds.join() !== (b.extraIds || []).join();
  const experiencesHere = state.experienceBookings.filter((e) => e.email === b.guest.email && e.date >= b.checkIn && e.date <= b.checkOut);

  const save = () => {
    if (problem || !avail || avail.min === 0) return toast("Those dates aren't available.", "error");
    dispatch({
      type: "booking/update",
      id: b.id,
      patch: { checkIn, checkOut, extraIds, quote: { total: q.total, n: q.n, discountTotal: q.discountTotal } },
      log: `Changed to ${fmtDate(checkIn)} – ${fmtDate(checkOut)}${extraIds.length ? `, ${extraIds.length} extras` : ""}`,
    });
    toast("Booking updated");
  };

  const cancel = () => {
    const msg = freeCancel
      ? "Cancel this booking? It's free on your flexible rate."
      : b.rate === "nonref"
        ? "This rate is non-refundable. Cancel anyway? The amount paid will not be refunded."
        : "It's less than 48 hours before arrival, so the first night will be charged. Cancel anyway?";
    if (!window.confirm(msg)) return;
    dispatch({ type: "booking/update", id: b.id, patch: { status: "cancelled" }, log: "Cancelled by guest" });
    toast("Your booking was cancelled");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div className="min-w-0 space-y-8">
        <section className="card overflow-hidden">
          <img src={room.images[0]} alt="" className="aspect-[16/7] w-full object-cover" />
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-3xl">{room.name}</h2>
              <Badge tone={tone}>{label}</Badge>
            </div>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                ["Booking number", b.id],
                ["Guest", b.guest.name],
                ["Arrive", `${fmtLong(b.checkIn)}, from ${site.checkIn}`],
                ["Depart", `${fmtLong(b.checkOut)}, by ${site.checkOut}`],
                ["Guests", `${b.adults} adults${b.children ? `, ${b.children} children` : ""}`],
                ["Meal plan", mealPlans.find((m) => m.id === b.meal)?.label],
                ["Rate", b.rate === "flex" ? "Flexible" : "Non-refundable"],
                ["Payment", b.payment.paidNow ? `Paid · card •••• ${b.payment.last4}` : `At the hotel · card •••• ${b.payment.last4}`],
              ].map(([k, v]) => (
                <div key={k}><dt className="text-xs font-bold uppercase tracking-widest text-mist">{k}</dt><dd className="mt-1 font-semibold">{v}</dd></div>
              ))}
            </dl>
            {b.guest.requests && <p className="mt-5 rounded-xl bg-sand p-4 text-sm"><b>Requests:</b> {b.guest.requests}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              {active && <Button variant="outline" onClick={() => downloadIcs(b, room)}><CalendarPlus size={16} /> Add to calendar</Button>}
              <Button variant="ghost" onClick={() => window.print()}><Printer size={16} /> Print confirmation</Button>
            </div>
          </div>
        </section>

        <section className="card p-6 sm:p-8">
          <h2 className="font-display text-3xl">Change your stay</h2>
          {!active ? (
            <p className="mt-4 rounded-2xl bg-sand p-5 text-mist">This booking is {label.toLowerCase()} and can no longer be changed.</p>
          ) : !editable ? (
            <p className="mt-4 rounded-2xl bg-sand p-5 text-mist">
              {b.rate === "nonref" ? "Non-refundable bookings can't be changed online." : "Changes are possible online until 48 hours before arrival."} Call us on <a className="link-u text-deep" href={site.phoneHref}>{site.phone}</a> and we'll do our best.
            </p>
          ) : (
            <>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field label="Check-in" type="date" min={todayIso()} value={checkIn} onChange={(e) => e.target.value && (setCheckIn(e.target.value), e.target.value >= checkOut && setCheckOut(addDaysIso(e.target.value, 1)))} />
                <Field label="Check-out" type="date" min={addDaysIso(checkIn, 1)} value={checkOut} onChange={(e) => e.target.value && setCheckOut(e.target.value)} />
              </div>
              {problem && <p className="mt-3 text-sm text-coral">{problem}</p>}
              {!problem && avail.min === 0 && <p className="mt-3 text-sm text-coral">Sold out on {avail.soldOutNights.map((d) => fmtDate(d, { day: "numeric", month: "short" })).join(", ")}.</p>}
              <p className="mb-3 mt-6 text-sm font-bold">Extras</p>
              <div className="grid gap-2">
                {extras.map((x) => (
                  <Choice key={x.id} type="checkbox" checked={extraIds.includes(x.id)} onChange={() => setExtraIds((c) => (c.includes(x.id) ? c.filter((i) => i !== x.id) : [...c, x.id]))}>
                    <span className="flex-1">{x.label}</span>
                    <span className="ml-auto pl-3 text-sm text-mist">{money2(x.price)}{x.unit === "person" ? " pp" : x.unit === "night" ? " / night" : ""}</span>
                  </Choice>
                ))}
              </div>
              {changed && q && <p className="mt-5 rounded-xl bg-sea/10 p-4 text-sm">New total <b>{money2(q.total)}</b> (was {money2(b.quote.total)}).</p>}
              <div className="mt-6 flex justify-end">
                <Button onClick={save} disabled={!changed || Boolean(problem) || avail?.min === 0}><Save size={16} /> Save changes</Button>
              </div>
            </>
          )}
        </section>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
        <div className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl">Price</h2>
          <div className="mt-4">{q ? <PriceBreakdown q={quote({ ...params, checkIn: b.checkIn, checkOut: b.checkOut, extraIds: b.extraIds || [], promo })} compact /> : null}</div>
          {active && (
            <div className="mt-6 border-t border-deep/10 pt-5">
              <p className="text-sm text-mist">
                {freeCancel ? "Free cancellation until 48 hours before arrival." : b.rate === "nonref" ? "Non-refundable." : "Cancelling now incurs a one-night charge."}
              </p>
              <Button variant="outline" className="mt-4 w-full" onClick={cancel}><XCircle size={16} /> Cancel booking</Button>
            </div>
          )}
        </div>
        <div className="card p-6">
          <h3 className="flex items-center gap-2 font-semibold"><Sparkles size={16} className="text-gold" /> Experiences during your stay</h3>
          {experiencesHere.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {experiencesHere.map((e) => <li key={e.id}>{fmtDate(e.date)} · {e.time} · {findExperience(e.experienceId)?.title}</li>)}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-mist">Nothing booked yet.</p>
          )}
          <Button to="/experiences" size="sm" variant="outline" className="mt-4">Add an experience</Button>
        </div>
        {b.log?.length > 0 && (
          <div className="card p-6">
            <h3 className="font-semibold">History</h3>
            <ul className="mt-3 space-y-2 text-sm text-mist">
              {[...b.log].reverse().map((l, n) => <li key={n}><span className="text-deep">{fmtDateTime(l.at)}</span> · {l.text}</li>)}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}

export default function Manage() {
  const { id } = useParams();
  return (
    <>
      <PageHeader eyebrow="Your booking" title={id ? "Manage your stay" : "Find your booking"} image="./images/concierge.webp" />
      <div className="container-x py-12">{id ? <Detail key={id} id={id} /> : <Lookup />}</div>
    </>
  );
}
