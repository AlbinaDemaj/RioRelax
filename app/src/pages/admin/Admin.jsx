import { Fragment, useMemo, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import {
  LayoutDashboard, BedDouble, CalendarRange, Euro, Sparkles, Inbox, Database, LogOut, Lock, ExternalLink, Search,
  LogIn, Users, Percent, Trash2,
} from "lucide-react";
import { Badge, Button, Empty, Field } from "../../components/ui";
import { Logo } from "../../components/Navbar";
import { useStore, useToast, newBookingId, newRef } from "../../store/store";
import { rooms, experiences } from "../../data/hotel";
import {
  BOOKING_STATUS, addDaysIso, findExperience, fmtDate, fmtDateTime, money, money2, nightlyPrice, quote, roomsLeft, todayIso,
} from "../../lib/utils";

const PIN = "1357";
const SESSION = "riorelax:admin";
const totalRooms = rooms.reduce((s, r) => s + r.inventory, 0);

function Login({ onIn }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-deep p-5">
      <img src="./images/concierge.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
      <form onSubmit={(e) => { e.preventDefault(); if (pin === PIN) { sessionStorage.setItem(SESSION, "1"); onIn(); } else setError("Wrong PIN."); }} className="relative w-full max-w-sm rounded-3xl bg-shell p-8 shadow-lift">
        <Logo />
        <h1 className="mt-6 font-display text-4xl">Front office</h1>
        <p className="mt-1 text-mist">Bookings, availability and rates.</p>
        <Field className="mt-6" label="PIN" type="password" inputMode="numeric" autoFocus value={pin} onChange={(e) => { setPin(e.target.value); setError(""); }} error={error} />
        <Button type="submit" className="mt-5 w-full"><Lock size={16} /> Sign in</Button>
        <p className="mt-4 rounded-xl bg-gold/20 px-4 py-3 text-sm">Demo PIN: <b className="tracking-widest">{PIN}</b></p>
        <Link to="/" className="mt-4 block text-center text-sm text-mist hover:text-deep">← Back to the website</Link>
      </form>
    </div>
  );
}

function Stat({ icon: Icon, label, value, sub }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-card">
      <div className="flex items-center justify-between text-mist"><span className="text-sm font-semibold">{label}</span><Icon size={18} /></div>
      <p className="mt-3 font-display text-4xl tabular-nums">{value}</p>
      {sub && <p className="mt-1 text-sm text-mist">{sub}</p>}
    </div>
  );
}

const occupancy = (iso, inventory) => {
  const free = rooms.reduce((s, r) => s + roomsLeft(r, iso, inventory), 0);
  return Math.round(((totalRooms - free) / totalRooms) * 100);
};

function Overview() {
  const { state, inventory } = useStore();
  const today = todayIso();
  const active = state.bookings.filter((b) => !["cancelled", "no-show"].includes(b.status));
  const arrivals = active.filter((b) => b.checkIn === today);
  const departures = active.filter((b) => b.checkOut === today);
  const inHouse = active.filter((b) => b.status === "checked-in");
  const month = today.slice(0, 7);
  const monthRevenue = active.filter((b) => new Date(b.createdAt).toISOString().slice(0, 7) === month).reduce((s, b) => s + b.quote.total, 0);
  const days = Array.from({ length: 14 }, (_, i) => addDaysIso(today, i));
  const occ = days.map((d) => occupancy(d, inventory));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Percent} label="Occupancy tonight" value={`${occ[0]}%`} sub={`${totalRooms} rooms in total`} />
        <Stat icon={LogIn} label="Arrivals today" value={arrivals.length} sub={`${departures.length} departures`} />
        <Stat icon={Users} label="In house" value={inHouse.length} sub="Checked-in bookings" />
        <Stat icon={Euro} label="Booked this month" value={money(monthRevenue)} sub={`${active.length} active bookings`} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <h3 className="font-semibold">Occupancy, next 14 nights</h3>
          <div className="mt-6 flex h-52 items-end gap-2">
            {occ.map((v, i) => (
              <div key={days[i]} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-[11px] tabular-nums text-mist">{v}%</span>
                <div className={`w-full rounded-t-lg ${v > 85 ? "bg-coral" : v > 60 ? "bg-sea" : "bg-sea/50"}`} style={{ height: `${Math.max(4, v * 1.5)}px` }} />
                <span className="text-[11px] font-semibold text-mist">{fmtDate(days[i], { weekday: "narrow" })}{Number(days[i].slice(8))}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <h3 className="font-semibold">Next arrivals</h3>
          {active.filter((b) => b.checkIn >= today && b.status === "confirmed").length === 0 ? (
            <p className="mt-4 text-sm text-mist">No upcoming arrivals. Load sample data from Settings to explore.</p>
          ) : (
            <ul className="mt-4 divide-y divide-deep/5">
              {active.filter((b) => b.checkIn >= today && b.status === "confirmed").sort((a, b) => a.checkIn.localeCompare(b.checkIn)).slice(0, 6).map((b) => (
                <li key={b.id} className="flex justify-between gap-3 py-2.5 text-sm">
                  <span><b>{b.guest.name}</b><span className="block text-mist">{b.roomName}</span></span>
                  <span className="text-right">{fmtDate(b.checkIn)}<span className="block text-mist">{b.quote.n} nights</span></span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function Bookings() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [openId, setOpenId] = useState(null);
  const list = state.bookings
    .filter((b) => (status === "all" || b.status === status) && (!q || `${b.id} ${b.guest.name} ${b.guest.email}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const act = (b, s, text) => {
    dispatch({ type: "booking/update", id: b.id, patch: { status: s }, log: text });
    toast(`${b.id}: ${BOOKING_STATUS[s][0]}`);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-mist" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, email or booking no." className="h-11 w-72 rounded-full border border-deep/15 bg-white pl-9 pr-4 text-sm" />
        </label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-11 rounded-full border border-deep/15 bg-white px-4 text-sm font-semibold">
          <option value="all">All statuses</option>
          {Object.entries(BOOKING_STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <span className="text-sm text-mist">{list.length} bookings</span>
      </div>
      {list.length === 0 ? (
        <div className="mt-6"><Empty icon={BedDouble} title="No bookings" text="Bookings made on the website appear here instantly." /></div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-3xl bg-white shadow-card">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="border-b border-deep/10 text-left text-xs uppercase tracking-wider text-mist">
              <tr><th className="p-4">Guest</th><th>Room</th><th>Stay</th><th>Total</th><th>Status</th><th className="p-4 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-deep/5">
              {list.map((b) => {
                const [label, tone] = BOOKING_STATUS[b.status];
                const today = todayIso();
                return (
                  <Fragment key={b.id}>
                    <tr className={`cursor-pointer hover:bg-sand/50 ${["cancelled", "no-show"].includes(b.status) ? "opacity-50" : ""}`} onClick={() => setOpenId(openId === b.id ? null : b.id)}>
                      <td className="p-4"><p className="font-semibold">{b.guest.name}</p><p className="text-xs text-mist">{b.id} · {b.guest.country}</p></td>
                      <td>{b.roomName}<p className="text-xs text-mist">{b.adults}A{b.children ? ` ${b.children}C` : ""} · {b.meal.toUpperCase()} · {b.rate === "flex" ? "Flex" : "Non-ref"}</p></td>
                      <td>{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)}<p className="text-xs text-mist">{b.quote.n} nights</p></td>
                      <td className="font-semibold">{money2(b.quote.total)}<p className="text-xs font-normal text-mist">{b.payment.paidNow ? "Paid" : "Pay at hotel"}</p></td>
                      <td><Badge tone={tone}>{label}</Badge></td>
                      <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-1">
                          {b.status === "confirmed" && b.checkIn <= today && <button type="button" className="rounded-full bg-sea px-3 py-1.5 text-xs font-semibold text-shell" onClick={() => act(b, "checked-in", "Checked in")}>Check in</button>}
                          {b.status === "checked-in" && <button type="button" className="rounded-full bg-deep px-3 py-1.5 text-xs font-semibold text-shell" onClick={() => act(b, "checked-out", "Checked out")}>Check out</button>}
                          {b.status === "confirmed" && b.checkIn < today && <button type="button" className="rounded-full px-3 py-1.5 text-xs font-semibold text-coral hover:bg-coral/10" onClick={() => act(b, "no-show", "Marked no-show")}>No-show</button>}
                          {b.status === "confirmed" && <button type="button" className="rounded-full px-3 py-1.5 text-xs font-semibold text-coral hover:bg-coral/10" onClick={() => window.confirm(`Cancel ${b.id}?`) && act(b, "cancelled", "Cancelled by staff")}>Cancel</button>}
                        </div>
                      </td>
                    </tr>
                    {openId === b.id && (
                      <tr className="bg-sand/40">
                        <td colSpan={6} className="p-5 text-sm">
                          <div className="grid gap-4 md:grid-cols-3">
                            <p><b>Contact</b><br />{b.guest.email}<br />{b.guest.phone}<br />Arrival: {b.guest.arrival}</p>
                            <p><b>Requests</b><br />{b.guest.requests || "—"}<br /><b>Extras</b><br />{(b.extraIds || []).join(", ") || "—"}</p>
                            <div><b>History</b>{(b.log || []).map((l, i) => <p key={i} className="text-mist">{fmtDateTime(l.at)} · {l.text}</p>)}</div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Availability() {
  const { dispatch, inventory } = useStore();
  const [start, setStart] = useState(0);
  const days = Array.from({ length: 14 }, (_, i) => addDaysIso(todayIso(), start + i));
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-mist">Rooms left per night. Click a night to stop or reopen sales for that room type.</p>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={start === 0} onClick={() => setStart((s) => Math.max(0, s - 14))}>← Earlier</Button>
          <Button size="sm" variant="outline" onClick={() => setStart((s) => s + 14)}>Later →</Button>
        </div>
      </div>
      <div className="overflow-x-auto rounded-3xl bg-white p-4 shadow-card">
        <table className="w-full min-w-[900px] text-center text-sm">
          <thead>
            <tr>
              <th className="p-2 text-left text-xs uppercase tracking-wider text-mist">Room type</th>
              {days.map((d) => <th key={d} className="p-2 text-xs font-semibold text-mist">{fmtDate(d, { weekday: "short" })}<br />{Number(d.slice(8))}</th>)}
            </tr>
          </thead>
          <tbody>
            {rooms.map((r) => (
              <tr key={r.id} className="border-t border-deep/5">
                <td className="p-2 text-left font-semibold">{r.name}<span className="block text-xs font-normal text-mist">{r.inventory} rooms</span></td>
                {days.map((d) => {
                  const blocked = (inventory.blocks[r.id] || []).includes(d);
                  const left = roomsLeft(r, d, inventory);
                  return (
                    <td key={d} className="p-1">
                      <button
                        type="button"
                        onClick={() => dispatch({ type: "block/toggle", roomId: r.id, dates: [d], on: !blocked })}
                        title={blocked ? "Closed by staff, click to reopen" : "Click to stop sales"}
                        className={`h-10 w-full rounded-lg text-sm font-semibold transition ${blocked ? "bg-deep text-shell" : left === 0 ? "bg-coral/15 text-coral" : left <= 2 ? "bg-gold/25" : "bg-sea/10 text-sea"}`}
                      >
                        {blocked ? "✕" : left}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-mist">Dark = closed by staff · red = sold out · yellow = 1–2 left.</p>
      </div>
    </div>
  );
}

function Rates() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const sample = [todayIso(), addDaysIso(todayIso(), 60), addDaysIso(todayIso(), 200)];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-mist">Base price is for two guests in shoulder season. Seasons and weekends are applied on top.</p>
        {Object.keys(state.overrides).length > 0 && <Button size="sm" variant="outline" onClick={() => { dispatch({ type: "rate/reset" }); toast("Rates reset"); }}>Reset rates</Button>}
      </div>
      <div className="overflow-x-auto rounded-3xl bg-white shadow-card">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-deep/10 text-left text-xs uppercase tracking-wider text-mist">
            <tr><th className="p-4">Room type</th><th>Base price</th>{sample.map((d) => <th key={d}>{fmtDate(d, { day: "numeric", month: "short" })}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-deep/5">
            {rooms.map((r) => {
              const base = state.overrides[r.id]?.base ?? r.base;
              return (
                <tr key={r.id}>
                  <td className="p-4 font-semibold">{r.name}</td>
                  <td>
                    <label className="flex items-center gap-1">€
                      <input type="number" min="20" step="5" defaultValue={base} aria-label={`Base price ${r.name}`} className="h-9 w-24 rounded-lg border border-deep/15 px-2"
                        onBlur={(e) => { const v = Number(e.target.value); if (v >= 20 && v !== base) { dispatch({ type: "rate/set", roomId: r.id, patch: { base: v } }); toast(`${r.name}: base ${money(v)}`); } }} />
                    </label>
                  </td>
                  {sample.map((d) => <td key={d} className="tabular-nums">{money(nightlyPrice(r, d, state.overrides))}</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ExperiencesAdmin() {
  const { state, dispatch } = useStore();
  const list = [...state.experienceBookings].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  if (!list.length) return <Empty icon={Sparkles} title="No experience bookings" text="Spa treatments and tours booked by guests appear here." />;
  return (
    <div className="overflow-x-auto rounded-3xl bg-white shadow-card">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="border-b border-deep/10 text-left text-xs uppercase tracking-wider text-mist">
          <tr><th className="p-4">When</th><th>Experience</th><th>Guest</th><th>People</th><th>Total</th><th className="p-4 text-right">Status</th></tr>
        </thead>
        <tbody className="divide-y divide-deep/5">
          {list.map((e) => (
            <tr key={e.id} className={e.status === "cancelled" ? "opacity-50" : ""}>
              <td className="p-4 font-semibold">{fmtDate(e.date)} · {e.time}</td>
              <td>{findExperience(e.experienceId)?.title}</td>
              <td>{e.name}<p className="text-xs text-mist">{e.stayId ? `Room charge · ${e.stayId}` : "Pay on the day"}</p></td>
              <td>{e.people}</td>
              <td>{money(e.total)}</td>
              <td className="p-4 text-right">
                {e.status === "cancelled" ? <Badge tone="coral">Cancelled</Badge> : (
                  <button type="button" className="text-xs font-semibold text-coral" onClick={() => dispatch({ type: "experience/update", id: e.id, patch: { status: "cancelled" } })}>Cancel</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function InboxAdmin() {
  const { state, dispatch } = useStore();
  const [openId, setOpenId] = useState(null);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-3xl bg-white shadow-card">
        <h3 className="border-b border-deep/5 p-5 font-semibold">Messages ({state.messages.filter((m) => !m.read).length} unread)</h3>
        {state.messages.length === 0 ? <p className="p-5 text-sm text-mist">No messages yet.</p> : (
          <ul className="divide-y divide-deep/5">
            {state.messages.map((m) => (
              <li key={m.id} className={openId === m.id ? "bg-sand/50" : ""}>
                <button type="button" onClick={() => { setOpenId(openId === m.id ? null : m.id); dispatch({ type: "message/read", id: m.id }); }} className="w-full p-5 text-left">
                  <p className="flex justify-between"><span className={m.read ? "" : "font-bold"}>{m.name}</span><span className="text-xs text-mist">{fmtDateTime(m.at)}</span></p>
                  <p className="text-sm text-mist">{m.topic}</p>
                </button>
                {openId === m.id && (
                  <div className="px-5 pb-5 text-sm">
                    <p className="whitespace-pre-line rounded-xl bg-white p-4">{m.message}</p>
                    <div className="mt-3 flex gap-4">
                      <a href={`mailto:${m.email}?subject=Re: ${m.topic}`} className="font-semibold text-sea">Reply</a>
                      <button type="button" className="text-mist" onClick={() => dispatch({ type: "message/delete", id: m.id })}>Delete</button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="self-start rounded-3xl bg-white p-5 shadow-card">
        <h3 className="font-semibold">Newsletter subscribers ({state.subscribers.length})</h3>
        <ul className="mt-3 divide-y divide-deep/5 text-sm">
          {state.subscribers.map((s) => <li key={s.email} className="flex justify-between py-2"><span>{s.email}</span><span className="text-mist">{fmtDate(new Date(s.at))}</span></li>)}
        </ul>
      </div>
    </div>
  );
}

function Settings() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const seed = () => {
    const guests = [["Sophie Laurent", "France"], ["Daniel Novak", "Czechia"], ["Arta Krasniqi", "Kosovo"], ["Luca Romano", "Italy"], ["Emma Clarke", "UK"], ["Jonas Weber", "Germany"], ["Mila Petrović", "Serbia"], ["Noah Fischer", "Austria"]];
    const plan = [[0, 3, "checked-in"], [0, 2, "confirmed"], [-2, 0, "checked-in"], [1, 4, "confirmed"], [3, 7, "confirmed"], [6, 9, "confirmed"], [10, 15, "confirmed"], [-5, -2, "checked-out"]];
    plan.forEach(([a, z, status], i) => {
      const room = rooms[i % rooms.length];
      const checkIn = addDaysIso(todayIso(), a);
      const checkOut = addDaysIso(todayIso(), z || a + 2);
      const [name, country] = guests[i];
      const q = quote({ room, checkIn, checkOut, adults: 2, children: 0, meal: i % 2 ? "bb" : "hb", rate: i % 3 ? "flex" : "nonref", overrides: state.overrides });
      dispatch({
        type: "booking/import",
        booking: {
          id: newBookingId(), createdAt: Date.now() - i * 86400000 * 3, roomId: room.id, roomName: room.name, checkIn, checkOut, adults: 2, children: 0,
          meal: i % 2 ? "bb" : "hb", rate: i % 3 ? "flex" : "nonref", extraIds: i % 2 ? ["late-checkout"] : [], promo: null,
          quote: { total: q.total, n: q.n, discountTotal: q.discountTotal },
          guest: { name, email: `${name.split(" ")[0].toLowerCase()}@example.com`, phone: "+355 69 000 " + (1000 + i), country, arrival: "15:00–18:00", requests: i === 2 ? "Anniversary, quiet room please" : "" },
          payment: { last4: "4242", paidNow: !(i % 3) }, status, log: [{ at: Date.now(), text: "Sample booking" }],
        },
      });
    });
    experiences.slice(0, 4).forEach((exp, i) =>
      dispatch({ type: "experience/book", booking: { id: newRef(), experienceId: exp.id, date: addDaysIso(todayIso(), i + 1), time: exp.times[0], people: 2, total: exp.perGroup ? exp.price : exp.price * 2, name: guests[i][0], email: "guest@example.com", stayId: null, status: "confirmed", createdAt: Date.now() } })
    );
    dispatch({ type: "message/send", message: { id: newRef(), name: "Elira Hoxha", email: "elira@example.com", topic: "Weddings & events", message: "We're planning a wedding for 80 guests next September. Could you send us your packages and availability?", at: Date.now() - 7200000, read: false } });
    toast("Sample data loaded");
  };
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-3xl bg-white p-6 shadow-card">
        <Database className="text-sea" />
        <h3 className="mt-4 font-display text-2xl">Load sample data</h3>
        <p className="mt-1 text-sm text-mist">Adds 8 bookings (arrivals, in-house, upcoming, past), 4 experiences and a message. Your own data is kept.</p>
        <Button className="mt-5" onClick={seed}>Load sample data</Button>
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-card">
        <Trash2 className="text-coral" />
        <h3 className="mt-4 font-display text-2xl">Reset everything</h3>
        <p className="mt-1 text-sm text-mist">Clears every booking, experience, message, rate change and closed date in this browser.</p>
        <Button variant="outline" className="mt-5" onClick={() => { if (window.confirm("Delete all demo data?")) { dispatch({ type: "demo/reset" }); toast("All data cleared"); } }}>Reset demo</Button>
      </div>
    </div>
  );
}

const nav = [
  { to: "", label: "Overview", icon: LayoutDashboard, el: <Overview /> },
  { to: "bookings", label: "Bookings", icon: BedDouble, el: <Bookings /> },
  { to: "availability", label: "Availability", icon: CalendarRange, el: <Availability /> },
  { to: "rates", label: "Rates", icon: Euro, el: <Rates /> },
  { to: "experiences", label: "Experiences", icon: Sparkles, el: <ExperiencesAdmin /> },
  { to: "inbox", label: "Inbox", icon: Inbox, el: <InboxAdmin /> },
  { to: "settings", label: "Settings", icon: Database, el: <Settings /> },
];

export default function Admin() {
  const { state } = useStore();
  const [signedIn, setSignedIn] = useState(() => sessionStorage.getItem(SESSION) === "1");
  const badges = useMemo(() => ({
    bookings: state.bookings.filter((b) => b.status === "confirmed" && b.checkIn === todayIso()).length,
    inbox: state.messages.filter((m) => !m.read).length,
  }), [state.bookings, state.messages]);

  if (!signedIn) return <Login onIn={() => setSignedIn(true)} />;
  return (
    <div className="min-h-screen bg-shell lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="bg-deep text-shell lg:sticky lg:top-0 lg:h-screen">
        <div className="p-5"><Logo light /><p className="mt-1 hidden text-xs text-shell/50 lg:block">Front office</p></div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {nav.map((n) => (
            <NavLink key={n.to} to={`/admin/${n.to}`} end={n.to === ""} className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${isActive ? "bg-shell text-deep" : "text-shell/70 hover:bg-shell/10 hover:text-shell"}`}>
              <n.icon size={18} /> {n.label}
              {badges[n.to] > 0 && <span className="ml-auto rounded-full bg-gold px-2 text-xs font-bold text-deep">{badges[n.to]}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="hidden space-y-1 px-3 lg:absolute lg:bottom-4 lg:block lg:w-[260px]">
          <Link to="/" target="_blank" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-shell/70 hover:bg-shell/10"><ExternalLink size={16} /> View website</Link>
          <button type="button" onClick={() => { sessionStorage.removeItem(SESSION); setSignedIn(false); }} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-shell/70 hover:bg-shell/10"><LogOut size={16} /> Sign out</button>
        </div>
      </aside>
      <div className="min-w-0 p-5 sm:p-8">
        <Routes>
          {nav.map((n) => (
            <Route key={n.to} {...(n.to ? { path: n.to } : { index: true })} element={
              <>
                <header className="mb-8">
                  <p className="text-sm text-mist">{fmtDate(new Date(), { weekday: "long", day: "numeric", month: "long" })}</p>
                  <h1 className="font-display text-5xl">{n.label}</h1>
                </header>
                {n.el}
              </>
            } />
          ))}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  );
}
