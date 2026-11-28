import { useState } from "react";
import { Link } from "react-router-dom";
import { BedDouble, Sparkles, UserRound, ChevronRight } from "lucide-react";
import { Badge, Button, Empty, Field, PageHeader } from "../components/ui";
import { useStore, useToast } from "../store/store";
import { findRoom } from "../data/hotel";
import { BOOKING_STATUS, findExperience, fmtDate, money, money2, todayIso } from "../lib/utils";

export default function Trips() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState("stays");
  const [profile, setProfile] = useState({ name: "", email: "", phone: "", country: "", ...state.profile });

  const upcoming = state.bookings.filter((b) => b.status === "confirmed" && b.checkOut >= todayIso()).sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const past = state.bookings.filter((b) => !upcoming.includes(b));
  const tabs = [
    { id: "stays", label: "Stays", icon: BedDouble, n: state.bookings.length },
    { id: "experiences", label: "Experiences", icon: Sparkles, n: state.experienceBookings.length },
    { id: "profile", label: "Details", icon: UserRound },
  ];

  const StayRow = ({ b }) => {
    const room = findRoom(b.roomId);
    const [label, tone] = BOOKING_STATUS[b.status];
    return (
      <Link to={`/booking/${b.id}`} className="card flex items-center gap-5 overflow-hidden p-0 transition hover:shadow-lift">
        <img src={room.images[0]} alt="" className="h-28 w-32 shrink-0 object-cover sm:w-44" />
        <div className="min-w-0 flex-1 py-4">
          <p className="font-display text-xl">{room.name}</p>
          <p className="text-sm text-mist">{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)} · {b.quote.n} nights · {b.id}</p>
          <p className="mt-1 text-sm font-semibold">{money2(b.quote.total)}</p>
        </div>
        <Badge tone={tone}>{label}</Badge>
        <ChevronRight className="mr-4 shrink-0 text-mist" />
      </Link>
    );
  };

  return (
    <>
      <PageHeader eyebrow="My trips" title="Your RioRelax" intro="Stays and experiences booked on this device, all in one place." image="./images/hero-villa-balcony.webp" />
      <div className="container-x py-12">
        <div className="no-scrollbar flex gap-2 overflow-x-auto" role="tablist">
          {tabs.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition ${tab === t.id ? "bg-deep text-shell" : "bg-white text-deep/70 shadow-card hover:text-deep"}`}>
              <t.icon size={16} /> {t.label} {t.n > 0 && <span className="opacity-60">{t.n}</span>}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {tab === "stays" &&
            (state.bookings.length === 0 ? (
              <Empty icon={BedDouble} title="No stays yet" text="When you book a room it will appear here." action={<Button to="/rooms">Find a room</Button>} />
            ) : (
              <div className="space-y-10">
                {[["Upcoming", upcoming], ["Past & cancelled", past]].map(([label, list]) =>
                  list.length ? (
                    <div key={label}>
                      <h2 className="mb-4 font-display text-3xl">{label}</h2>
                      <div className="grid gap-4">{list.map((b) => <StayRow key={b.id} b={b} />)}</div>
                    </div>
                  ) : null
                )}
              </div>
            ))}

          {tab === "experiences" &&
            (state.experienceBookings.length === 0 ? (
              <Empty icon={Sparkles} title="No experiences yet" text="Massages, boat trips and dinners you book will show here." action={<Button to="/experiences">Browse experiences</Button>} />
            ) : (
              <ul className="grid gap-4 md:grid-cols-2">
                {state.experienceBookings.map((e) => {
                  const exp = findExperience(e.experienceId);
                  return (
                    <li key={e.id} className="card flex items-center gap-4 p-4">
                      <img src={exp.image} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                      <div className="flex-1">
                        <p className="font-semibold">{exp.title}</p>
                        <p className="text-sm text-mist">{fmtDate(e.date)} · {e.time} · {exp.perGroup ? "for two" : `${e.people} people`} · {money(e.total)}</p>
                      </div>
                      {e.status === "cancelled" ? (
                        <Badge tone="coral">Cancelled</Badge>
                      ) : (
                        <button type="button" className="text-sm font-semibold text-coral" onClick={() => { if (window.confirm("Cancel this experience?")) { dispatch({ type: "experience/update", id: e.id, patch: { status: "cancelled" } }); toast("Experience cancelled"); } }}>
                          Cancel
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            ))}

          {tab === "profile" && (
            <form className="card max-w-2xl p-8" onSubmit={(e) => { e.preventDefault(); dispatch({ type: "profile/save", profile }); toast("Details saved"); }}>
              <h2 className="font-display text-3xl">Saved details</h2>
              <p className="mt-1 text-mist">Used to pre-fill your next booking on this device.</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[["name", "Name"], ["email", "Email"], ["phone", "Phone"], ["country", "Country"]].map(([k, l]) => (
                  <Field key={k} label={l} value={profile[k] || ""} onChange={(e) => setProfile({ ...profile, [k]: e.target.value })} />
                ))}
              </div>
              <div className="mt-6 flex flex-wrap justify-between gap-3">
                <Button type="button" variant="ghost" onClick={() => { if (window.confirm("Remove all bookings and saved details from this device?")) { dispatch({ type: "demo/reset" }); setProfile({}); toast("Everything was cleared"); } }}>
                  Clear all my data
                </Button>
                <Button type="submit">Save details</Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
