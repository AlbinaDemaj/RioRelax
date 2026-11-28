import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, Users, Minus, Plus, Search, Maximize2, BedDouble, Eye, Star } from "lucide-react";
import { Badge, Button } from "./ui";
import { useStore } from "../store/store";
import { addDaysIso, daysBetween, fitsGuests, fmtDate, money, quote, stayAvailability, stayProblem, todayIso } from "../lib/utils";

function Counter({ label, sub, value, onChange, min, max }) {
  return (
    <div className="flex items-center justify-between gap-6 py-3">
      <div>
        <p className="font-semibold">{label}</p>
        <p className="text-sm text-mist">{sub}</p>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} className="flex h-9 w-9 items-center justify-center rounded-full border border-deep/20 disabled:opacity-30" aria-label={`Fewer ${label.toLowerCase()}`}>
          <Minus size={15} />
        </button>
        <span className="w-5 text-center font-semibold tabular-nums">{value}</span>
        <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} className="flex h-9 w-9 items-center justify-center rounded-full border border-deep/20 disabled:opacity-30" aria-label={`More ${label.toLowerCase()}`}>
          <Plus size={15} />
        </button>
      </div>
    </div>
  );
}

/* Guests picker in a small popover that closes on outside click / Escape. */
export function GuestsPicker({ adults, children, onChange, className = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={ref} className={`relative ${className}`}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex h-full w-full items-center gap-3 text-left">
        <Users size={18} className="shrink-0 text-sea" />
        <span>
          <span className="block text-[11px] font-bold uppercase tracking-wider text-mist">Guests</span>
          <span className="font-semibold">
            {adults} {adults === 1 ? "adult" : "adults"}
            {children > 0 && `, ${children} ${children === 1 ? "child" : "children"}`}
          </span>
        </span>
      </button>
      {open && (
        <div className="absolute left-0 top-full z-40 mt-3 w-72 rounded-2xl bg-white p-4 text-deep shadow-lift">
          <Counter label="Adults" sub="13 and over" value={adults} min={1} max={4} onChange={(v) => onChange({ adults: v })} />
          <Counter label="Children" sub="Ages 2–12, cots free" value={children} min={0} max={3} onChange={(v) => onChange({ children: v })} />
          <Button size="sm" className="mt-2 w-full" type="button" onClick={() => setOpen(false)}>Done</Button>
        </div>
      )}
    </div>
  );
}

/* Check-in / check-out / guests bar. Writes to the shared search and goes to /rooms. */
export function SearchBar({ onSearched, compact = false }) {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const [s, setS] = useState(state.search);
  const [error, setError] = useState("");
  useEffect(() => setS(state.search), [state.search]);

  const update = (patch) => {
    setError("");
    setS((cur) => {
      const next = { ...cur, ...patch };
      if (patch.checkIn && next.checkOut <= patch.checkIn) next.checkOut = addDaysIso(patch.checkIn, 1);
      return next;
    });
  };

  const submit = (e) => {
    e.preventDefault();
    const problem = stayProblem(s.checkIn, s.checkOut);
    if (problem) return setError(problem);
    dispatch({ type: "search", search: s });
    if (onSearched) onSearched(s);
    else navigate("/rooms");
  };

  const nights = daysBetween(s.checkIn, s.checkOut);
  const cell = "flex items-center gap-3 rounded-2xl px-4 py-2 transition hover:bg-deep/5";
  return (
    <form onSubmit={submit} className={`rounded-3xl bg-shell p-2 text-deep shadow-lift ${compact ? "" : "sm:p-2.5"}`}>
      <div className="grid gap-1 sm:grid-cols-[1fr_1fr_1.1fr_auto]">
        <label className={cell}>
          <CalendarDays size={18} className="shrink-0 text-sea" />
          <span className="flex-1">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-mist">Check-in</span>
            <input type="date" required min={todayIso()} value={s.checkIn} onChange={(e) => e.target.value && update({ checkIn: e.target.value })} className="w-full bg-transparent font-semibold outline-none" />
          </span>
        </label>
        <label className={cell}>
          <CalendarDays size={18} className="shrink-0 text-sea" />
          <span className="flex-1">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-mist">Check-out {nights > 0 && `· ${nights} ${nights === 1 ? "night" : "nights"}`}</span>
            <input type="date" required min={addDaysIso(s.checkIn, 1)} value={s.checkOut} onChange={(e) => e.target.value && update({ checkOut: e.target.value })} className="w-full bg-transparent font-semibold outline-none" />
          </span>
        </label>
        <GuestsPicker className={cell} adults={s.adults} children={s.children} onChange={update} />
        <Button type="submit" size="lg" className="h-auto min-h-14">
          <Search size={18} /> Check availability
        </Button>
      </div>
      {error && <p className="px-4 pb-2 pt-3 text-sm font-semibold text-coral">{error}</p>}
    </form>
  );
}

/* A room in the results list, priced for the current search. */
export function RoomCard({ room, layout = "row" }) {
  const { state, inventory } = useStore();
  const { checkIn, checkOut, adults, children } = state.search;
  const fits = fitsGuests(room, adults, children);
  const problem = stayProblem(checkIn, checkOut);
  const avail = problem ? null : stayAvailability(room, checkIn, checkOut, inventory);
  const q = problem ? null : quote({ room, checkIn, checkOut, adults, children, overrides: state.overrides });
  const soldOut = avail && avail.min === 0;

  return (
    <article className={`group overflow-hidden rounded-3xl bg-white shadow-card transition duration-500 hover:shadow-lift ${layout === "row" ? "grid md:grid-cols-[1.1fr_1fr]" : "flex flex-col"}`}>
      <Link to={`/rooms/${room.id}`} className="relative block overflow-hidden" aria-label={room.name}>
        <img src={room.images[0]} alt="" loading="lazy" className={`w-full object-cover transition duration-700 group-hover:scale-105 ${layout === "row" ? "h-full min-h-[260px]" : "aspect-[4/3]"}`} />
        <div className="absolute left-4 top-4 flex gap-2">
          {room.popular && <Badge tone="gold"><Star size={11} fill="currentColor" /> Guest favourite</Badge>}
          {room.adultsOnly && <Badge tone="dark">Adults only</Badge>}
        </div>
      </Link>
      <div className="flex flex-col p-6 sm:p-8">
        <h3 className="font-display text-3xl">{room.name}</h3>
        <p className="mt-1 text-mist">{room.short}</p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-deep/80">
          <li className="flex items-center gap-1.5"><Maximize2 size={14} className="text-sea" /> {room.size} m²</li>
          <li className="flex items-center gap-1.5"><BedDouble size={14} className="text-sea" /> {room.beds}</li>
          <li className="flex items-center gap-1.5"><Users size={14} className="text-sea" /> Up to {room.maxGuests}</li>
          <li className="flex items-center gap-1.5 capitalize"><Eye size={14} className="text-sea" /> {room.view} view</li>
        </ul>
        <div className="mt-auto pt-6">
          {!fits ? (
            <p className="rounded-xl bg-sand px-4 py-3 text-sm">Doesn't fit {adults} adults{children ? ` and ${children} children` : ""}. Max {room.maxGuests} guests{room.adultsOnly ? ", adults only" : ""}.</p>
          ) : soldOut ? (
            <p className="rounded-xl bg-coral/10 px-4 py-3 text-sm text-coral">Sold out on {avail.soldOutNights.slice(0, 2).map((d) => fmtDate(d, { day: "numeric", month: "short" })).join(", ")}{avail.soldOutNights.length > 2 ? "…" : ""}. Try other dates.</p>
          ) : null}
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            {q && (
              <div>
                <p className="font-display text-3xl">{money(q.roomTotal / q.n)}<span className="font-sans text-sm text-mist"> / night</span></p>
                <p className="text-sm text-mist">{money(q.roomTotal)} for {q.n} {q.n === 1 ? "night" : "nights"} · room only</p>
                {avail.min > 0 && avail.min <= 2 && fits && <p className="mt-1 text-sm font-semibold text-coral">Only {avail.min} left at this price</p>}
              </div>
            )}
            <div className="flex gap-2">
              <Button to={`/rooms/${room.id}`} variant="outline" size="sm">Details</Button>
              {fits && !soldOut && !problem && <Button to={`/book/${room.id}`} size="sm">Book</Button>}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
