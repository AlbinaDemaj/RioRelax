import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Clock, Users, CheckCircle2 } from "lucide-react";
import { Button, Field, Modal, PageHeader, QtyStepper, Reveal } from "../components/ui";
import { useStore, useToast, newRef } from "../store/store";
import { experiences } from "../data/hotel";
import { addDaysIso, experienceSpotsLeft, fmtDate, money, todayIso, validate, validators } from "../lib/utils";

function BookExperience({ exp, onClose }) {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const p = state.profile;
  const upcoming = state.bookings.filter((b) => b.status === "confirmed" && b.checkOut >= todayIso());
  const days = useMemo(() => Array.from({ length: 30 }, (_, i) => addDaysIso(todayIso(), i + 1)), []);
  const [date, setDate] = useState(days[0]);
  const [time, setTime] = useState("");
  const [people, setPeople] = useState(2);
  const [form, setForm] = useState({ name: p.name || "", email: p.email || "", stay: upcoming[0]?.id || "" });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);

  useEffect(() => {
    setDone(null);
    setTime("");
    // If the guest has a stay, default the date to their first full day.
    if (exp && upcoming[0]) setDate(upcoming[0].checkIn > todayIso() ? upcoming[0].checkIn : days[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exp]);

  if (!exp) return <Modal open={false} onClose={onClose} />;
  const slots = exp.times.map((t) => ({ t, left: experienceSpotsLeft(exp, date, t, state.experienceBookings) }));
  const left = slots.find((s) => s.t === time)?.left ?? 0;
  const count = exp.perGroup ? 2 : Math.max(1, Math.min(people, left || 1, 8));
  const total = exp.perGroup ? exp.price : exp.price * count;

  const book = (e) => {
    e.preventDefault();
    const errs = validate({ ...form, time }, { time: (v) => (v ? "" : "Pick a time."), name: validators.name, email: validators.email });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const booking = {
      id: newRef(), experienceId: exp.id, date, time, people: count, total, name: form.name.trim(), email: form.email.trim().toLowerCase(),
      stayId: form.stay || null, status: "confirmed", createdAt: Date.now(),
    };
    dispatch({ type: "experience/book", booking });
    setDone(booking);
    toast(`${exp.title} booked`);
  };

  return (
    <Modal open onClose={onClose} label={exp.title}>
      <img src={exp.image} alt="" className="aspect-[16/8] w-full object-cover" />
      <div className="p-6 sm:p-8">
        {done ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto text-palm" size={48} />
            <h2 className="mt-4 font-display text-3xl">It's booked</h2>
            <p className="mt-2 text-mist">{exp.title} · {fmtDate(done.date, { weekday: "long", day: "numeric", month: "long" })} at {done.time}</p>
            <p className="mt-4 font-display text-2xl tracking-widest">{done.id}</p>
            <p className="text-sm text-mist">{money(done.total)} · charged to your room or paid on the day</p>
            <Button className="mt-6" onClick={onClose}>Done</Button>
          </div>
        ) : (
          <form onSubmit={book} noValidate>
            <h2 className="font-display text-3xl">{exp.title}</h2>
            <p className="mt-1 text-mist">{exp.duration} · {money(exp.price)} {exp.perGroup ? "per couple" : "per person"}</p>
            <Field as="select" className="mt-6" label="Date" value={date} onChange={(e) => { setDate(e.target.value); setTime(""); }}>
              {days.map((d) => <option key={d} value={d}>{fmtDate(d, { weekday: "long", day: "numeric", month: "long" })}</option>)}
            </Field>
            <p className="mb-2 mt-5 text-sm font-bold">Time</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {slots.map((s) => (
                <button key={s.t} type="button" disabled={!s.left} onClick={() => setTime(s.t)} aria-pressed={time === s.t}
                  className={`rounded-xl border px-2 py-2.5 text-sm font-semibold transition ${time === s.t ? "border-sea bg-sea text-shell" : s.left ? "border-deep/15 bg-white hover:border-sea" : "border-transparent bg-deep/5 text-deep/30 line-through"}`}>
                  {s.t}
                  <span className={`block text-[11px] font-normal ${time === s.t ? "text-shell/80" : "text-mist"}`}>{s.left ? (exp.perGroup ? "available" : `${s.left} left`) : "full"}</span>
                </button>
              ))}
            </div>
            {errors.time && <p className="mt-2 text-sm text-coral">{errors.time}</p>}
            {!exp.perGroup && (
              <div className="mt-5 flex items-center justify-between rounded-2xl bg-sand p-4">
                <span className="font-semibold">People</span>
                <QtyStepper value={count} onChange={setPeople} max={Math.max(1, Math.min(8, left || 8))} />
              </div>
            )}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
              <Field label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
              {upcoming.length > 0 && (
                <Field as="select" label="Charge to my stay" className="sm:col-span-2" value={form.stay} onChange={(e) => setForm({ ...form, stay: e.target.value })}>
                  <option value="">Pay on the day</option>
                  {upcoming.map((b) => <option key={b.id} value={b.id}>{b.id} · {b.roomName} · {fmtDate(b.checkIn)}</option>)}
                </Field>
              )}
            </div>
            <Button type="submit" size="lg" className="mt-6 w-full">Book · {money(total)}</Button>
          </form>
        )}
      </div>
    </Modal>
  );
}

export default function Experiences() {
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState(null);
  const { hash } = useLocation();
  const cats = ["All", ...new Set(experiences.map((e) => e.category))];
  const list = cat === "All" ? experiences : experiences.filter((e) => e.category === cat);

  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "center" }), 200);
  }, [hash]);

  return (
    <>
      <PageHeader eyebrow="Spa & experiences" title="Beyond the sun lounger" intro="Treatments in the Olive Spa, boats to hidden coves and dinners on the pier. Hotel guests can charge everything to their room." image="./images/spa-bath.webp" />
      <div className="container-x py-12">
        <div className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={`rounded-full border px-5 py-2 text-sm font-semibold transition ${cat === c ? "border-deep bg-deep text-shell" : "border-deep/15 bg-white hover:border-deep/40"}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((e, n) => (
            <Reveal key={e.id} delay={(n % 3) * 0.06}>
              <article id={e.id} className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-card">
                <img src={e.image} alt="" className="aspect-[4/3] w-full object-cover" loading="lazy" />
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-sea">{e.category}</p>
                  <h2 className="mt-2 font-display text-2xl">{e.title}</h2>
                  <p className="mt-2 flex-1 text-mist">{e.blurb}</p>
                  <div className="mt-5 flex items-center justify-between">
                    <p className="flex gap-4 text-sm text-deep/80">
                      <span className="flex items-center gap-1.5"><Clock size={14} className="text-sea" /> {e.duration}</span>
                      <span className="flex items-center gap-1.5"><Users size={14} className="text-sea" /> {e.perGroup ? "For two" : `Up to ${e.capacity}`}</span>
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-deep/10 pt-5">
                    <p className="font-display text-2xl">{money(e.price)}<span className="font-sans text-sm text-mist"> {e.perGroup ? "/ couple" : "/ person"}</span></p>
                    <Button size="sm" onClick={() => setOpen(e)}>Book</Button>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
      {open && <BookExperience exp={open} onClose={() => setOpen(null)} />}
    </>
  );
}
