import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check, ChevronLeft, ChevronRight, Maximize2, BedDouble, Users, Eye, Clock, ShieldCheck, Ban } from "lucide-react";
import { Button, Badge, Empty } from "../components/ui";
import { GuestsPicker } from "../components/Stay";
import { useStore } from "../store/store";
import { findRoom, mealPlans, site } from "../data/hotel";
import { addDaysIso, fitsGuests, fmtDate, isoDate, money, nightlyPrice, parseIsoDate, quote, roomsLeft, stayAvailability, stayProblem, todayIso } from "../lib/utils";

/*
 * Month grid with the nightly price and availability for this room. Clicking a
 * day sets check-in, a second click sets check-out.
 */
function PriceCalendar({ room, checkIn, checkOut, onPick }) {
  const { state, inventory } = useStore();
  const [offset, setOffset] = useState(() => {
    const ci = parseIsoDate(checkIn);
    const now = new Date();
    return Math.max(0, (ci.getFullYear() - now.getFullYear()) * 12 + ci.getMonth() - now.getMonth());
  });
  const first = new Date(new Date().getFullYear(), new Date().getMonth() + offset, 1);
  const startPad = (first.getDay() + 6) % 7; // Monday first
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells = [...Array(startPad).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => isoDate(new Date(first.getFullYear(), first.getMonth(), i + 1)))];
  const today = todayIso();

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="font-display text-2xl">{fmtDate(first, { month: "long", year: "numeric" })}</p>
        <div className="flex gap-1">
          <button type="button" disabled={offset === 0} onClick={() => setOffset((o) => o - 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-deep/15 disabled:opacity-30" aria-label="Previous month"><ChevronLeft size={16} /></button>
          <button type="button" disabled={offset >= 11} onClick={() => setOffset((o) => o + 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-deep/15 disabled:opacity-30" aria-label="Next month"><ChevronRight size={16} /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold uppercase text-mist">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d} className="py-1">{d}</span>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((iso, i) => {
          if (!iso) return <span key={`p${i}`} />;
          const past = iso < today;
          const left = past ? 0 : roomsLeft(room, iso, inventory);
          const selected = iso >= checkIn && iso < checkOut;
          const edge = iso === checkIn || iso === addDaysIso(checkOut, -1);
          return (
            <button
              key={iso}
              type="button"
              disabled={past}
              onClick={() => onPick(iso)}
              title={past ? "" : left ? `${left} left` : "Sold out"}
              className={`flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition sm:aspect-auto sm:py-2 ${
                past ? "text-deep/20" : selected ? (edge ? "bg-sea text-shell" : "bg-sea/15 text-deep") : left === 0 ? "bg-coral/5 text-deep/40 line-through" : "hover:bg-sand"
              }`}
            >
              <span className="font-semibold">{Number(iso.slice(8))}</span>
              {!past && <span className={`hidden text-[10px] sm:block ${selected && edge ? "text-shell/80" : left === 0 ? "" : left <= 2 ? "text-coral" : "text-mist"}`}>{left === 0 ? "full" : `€${nightlyPrice(room, iso, state.overrides)}`}</span>}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-mist">Nightly price for two guests, room only. Red means only 1–2 rooms left.</p>
    </div>
  );
}

export default function Room() {
  const { id } = useParams();
  const room = findRoom(id);
  const { state, dispatch, inventory } = useStore();
  const navigate = useNavigate();
  const [image, setImage] = useState(0);
  const [meal, setMeal] = useState("bb");
  const [picking, setPicking] = useState(false); // waiting for the check-out click
  const s = state.search;

  const problem = stayProblem(s.checkIn, s.checkOut);
  const fits = room ? fitsGuests(room, s.adults, s.children) : false;
  const avail = room && !problem ? stayAvailability(room, s.checkIn, s.checkOut, inventory) : null;
  const q = useMemo(
    () => (room && !problem ? quote({ room, ...s, meal, overrides: state.overrides }) : null),
    [room, problem, s, meal, state.overrides]
  );

  if (!room) {
    return (
      <div className="container-x pb-16 pt-36">
        <Empty title="Room not found" text="It may have been renamed." action={<Button to="/rooms">See all rooms</Button>} />
      </div>
    );
  }

  const setSearch = (patch) => dispatch({ type: "search", search: patch });
  const pick = (iso) => {
    if (!picking || iso <= s.checkIn) {
      setSearch({ checkIn: iso, checkOut: addDaysIso(iso, 1) });
      setPicking(true);
    } else {
      setSearch({ checkOut: iso });
      setPicking(false);
    }
  };

  const bookable = q && fits && avail?.min > 0;

  return (
    <>
      <section className="bg-deep pb-10 pt-28 text-shell">
        <div className="container-x">
          <div className="grid gap-3 lg:grid-cols-[2fr_1fr]">
            <div className="relative overflow-hidden rounded-3xl">
              <img src={room.images[image]} alt={room.name} className="aspect-[16/10] w-full object-cover" />
              <div className="absolute bottom-4 right-4 flex gap-2">
                <button type="button" onClick={() => setImage((i) => (i - 1 + room.images.length) % room.images.length)} className="flex h-10 w-10 items-center justify-center rounded-full bg-shell/90 text-deep" aria-label="Previous photo"><ChevronLeft size={18} /></button>
                <button type="button" onClick={() => setImage((i) => (i + 1) % room.images.length)} className="flex h-10 w-10 items-center justify-center rounded-full bg-shell/90 text-deep" aria-label="Next photo"><ChevronRight size={18} /></button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
              {room.images.map((src, n) => (
                <button key={src + n} type="button" onClick={() => setImage(n)} className={`overflow-hidden rounded-2xl ring-2 transition ${n === image ? "ring-gold" : "ring-transparent opacity-70 hover:opacity-100"}`} aria-label={`Photo ${n + 1}`}>
                  <img src={src} alt="" className="aspect-[16/10] h-full w-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container-x grid gap-10 py-12 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="flex flex-wrap gap-2">
            {room.popular && <Badge tone="gold">Guest favourite</Badge>}
            {room.adultsOnly && <Badge tone="dark">Adults only</Badge>}
          </div>
          <h1 className="mt-3 font-display text-5xl sm:text-6xl">{room.name}</h1>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-deep/80">
            <li className="flex items-center gap-2"><Maximize2 size={16} className="text-sea" /> {room.size} m²</li>
            <li className="flex items-center gap-2"><BedDouble size={16} className="text-sea" /> {room.beds}</li>
            <li className="flex items-center gap-2"><Users size={16} className="text-sea" /> Up to {room.maxGuests} guests</li>
            <li className="flex items-center gap-2 capitalize"><Eye size={16} className="text-sea" /> {room.view} view</li>
          </ul>
          <p className="mt-6 text-lg leading-relaxed text-mist">{room.description}</p>

          <h2 className="mt-10 font-display text-3xl">In the room</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {room.amenities.map((a) => <li key={a} className="flex items-center gap-3"><Check size={16} className="text-palm" /> {a}</li>)}
          </ul>

          <h2 className="mt-10 font-display text-3xl">Prices & availability</h2>
          <div className="card mt-4 p-5 sm:p-6">
            <PriceCalendar room={room} checkIn={s.checkIn} checkOut={s.checkOut} onPick={pick} />
            {picking && <p className="mt-2 text-sm font-semibold text-sea">Now pick your check-out day.</p>}
          </div>

          <h2 className="mt-10 font-display text-3xl">Policies</h2>
          <ul className="mt-4 space-y-3 text-mist">
            <li className="flex gap-3"><Clock size={18} className="shrink-0 text-sea" /> Check-in from {site.checkIn}, check-out by {site.checkOut}.</li>
            <li className="flex gap-3"><ShieldCheck size={18} className="shrink-0 text-sea" /> Flexible rate: free cancellation until 48 hours before arrival.</li>
            <li className="flex gap-3"><Ban size={18} className="shrink-0 text-sea" /> No smoking indoors. Pets on request in garden-side rooms.</li>
          </ul>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card p-6">
            <div className="grid grid-cols-2 gap-2">
              <label className="rounded-2xl border border-deep/15 px-4 py-2">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-mist">Check-in</span>
                <input type="date" min={todayIso()} value={s.checkIn} onChange={(e) => e.target.value && setSearch({ checkIn: e.target.value, checkOut: e.target.value >= s.checkOut ? addDaysIso(e.target.value, 1) : s.checkOut })} className="w-full bg-transparent font-semibold outline-none" />
              </label>
              <label className="rounded-2xl border border-deep/15 px-4 py-2">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-mist">Check-out</span>
                <input type="date" min={addDaysIso(s.checkIn, 1)} value={s.checkOut} onChange={(e) => e.target.value && setSearch({ checkOut: e.target.value })} className="w-full bg-transparent font-semibold outline-none" />
              </label>
              <GuestsPicker className="col-span-2 rounded-2xl border border-deep/15 px-4 py-3" adults={s.adults} children={s.children} onChange={setSearch} />
            </div>

            <fieldset className="mt-5">
              <legend className="mb-2 text-sm font-bold">Meal plan</legend>
              <div className="grid gap-2">
                {mealPlans.map((m) => (
                  <label key={m.id} className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm ${meal === m.id ? "border-sea bg-sea/5" : "border-deep/15"}`}>
                    <span className="flex items-center gap-3"><input type="radio" name="meal" checked={meal === m.id} onChange={() => setMeal(m.id)} className="accent-[#1D6A73]" /> {m.label}</span>
                    <span className="text-mist">{m.perAdult ? `+${money(m.perAdult)} pp/night` : "Included"}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 border-t border-deep/10 pt-5">
              {problem ? (
                <p className="text-sm font-semibold text-coral">{problem}</p>
              ) : !fits ? (
                <p className="text-sm font-semibold text-coral">This room sleeps up to {room.maxGuests}{room.adultsOnly ? " adults, no children" : ""}.</p>
              ) : avail.min === 0 ? (
                <p className="text-sm font-semibold text-coral">Sold out on {avail.soldOutNights.map((d) => fmtDate(d, { day: "numeric", month: "short" })).join(", ")}.</p>
              ) : (
                <>
                  <div className="flex items-baseline justify-between">
                    <span className="text-mist">{q.n} {q.n === 1 ? "night" : "nights"}, {s.adults + s.children} guests</span>
                    <span className="font-display text-4xl">{money(q.total)}</span>
                  </div>
                  {q.discountTotal > 0 && <p className="mt-1 text-right text-sm font-semibold text-palm">Includes {money(q.discountTotal)} in savings</p>}
                  <p className="mt-1 text-right text-xs text-mist">Taxes included · flexible rate</p>
                </>
              )}
              <Button className="mt-5 w-full" size="lg" disabled={!bookable} onClick={() => navigate(`/book/${room.id}?meal=${meal}`)}>
                Reserve
              </Button>
              <p className="mt-3 text-center text-xs text-mist">You won't be charged yet on the flexible rate.</p>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
