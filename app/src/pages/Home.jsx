import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Waves, Sparkles, UtensilsCrossed, ConciergeBell, Baby, Sun, Star, Quote, MapPin, Plane, Ship } from "lucide-react";
import { Button, Eyebrow, Reveal, SectionTitle } from "../components/ui";
import { SearchBar, RoomCard } from "../components/Stay";
import { rooms, facilities, experiences, offers, testimonials, site } from "../data/hotel";
import { money } from "../lib/utils";

const slides = ["./images/hero-sea-dining.webp", "./images/hero-villa-balcony.webp", "./images/hero-lounger.webp"];
const facilityIcons = [Waves, Sun, Sparkles, UtensilsCrossed, ConciergeBell, Baby];

function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % slides.length), 7000);
    return () => clearInterval(id);
  }, []);
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden bg-deep text-shell">
      <AnimatePresence mode="sync">
        <motion.img
          key={slides[i]}
          src={slides[i]}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1.4 }, scale: { duration: 8, ease: "easeOut" } }}
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-b from-deep/70 via-deep/30 to-deep/80" />
      <div className="container-x relative flex flex-1 flex-col justify-end pb-10 pt-36">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} className="max-w-4xl">
          <Eyebrow light>Sarandë · Albanian Riviera</Eyebrow>
          <h1 className="mt-5 font-display text-6xl leading-[0.95] sm:text-7xl lg:text-[6.5rem]">
            Where the Ionian <span className="italic text-gold">slows</span> you down
          </h1>
          <p className="mt-6 max-w-xl text-lg text-shell/85 sm:text-xl">
            A 38-room boutique resort on the bay, with a private cove, an infinity pool and the islands of Ksamil on the horizon.
          </p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2 }} className="mt-10">
          <SearchBar />
          <p className="mt-3 text-sm text-shell/75">Best rate guaranteed when you book direct · Free cancellation on flexible rates</p>
        </motion.div>
      </div>
    </section>
  );
}

function Intro() {
  return (
    <section className="container-x grid items-center gap-14 py-24 lg:grid-cols-2">
      <Reveal>
        <SectionTitle
          eyebrow="Welcome"
          title="A small hotel with a very big view"
          intro="RioRelax was a sea captain's house before it was a hotel. We kept the stone, the shutters and the habit of watching the sunset from the pier, then added a spa, a saltwater pool and thirty-eight rooms that face the water or the olive garden."
        />
        <div className="mt-10 grid grid-cols-3 gap-6 border-t border-deep/10 pt-8">
          {[["9.4", "Guest rating"], ["38", "Rooms & suites"], ["300", "Days of sun"]].map(([n, l]) => (
            <div key={l}>
              <p className="font-display text-4xl text-sea">{n}</p>
              <p className="mt-1 text-sm text-mist">{l}</p>
            </div>
          ))}
        </div>
      </Reveal>
      <Reveal delay={0.1} className="relative">
        <img src="./images/room-azure-deluxe.webp" alt="Azure Deluxe room" className="aspect-[4/5] w-full rounded-[2rem] object-cover shadow-lift sm:w-4/5" loading="lazy" />
        <img src="./images/service-breakfast.webp" alt="Breakfast served in the room" className="absolute -bottom-10 right-0 hidden w-1/2 rounded-3xl border-8 border-shell object-cover shadow-lift sm:block" loading="lazy" />
      </Reveal>
    </section>
  );
}

function FeaturedRooms() {
  const picks = [rooms[1], rooms[4], rooms[5]];
  return (
    <section className="bg-sand py-24">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle eyebrow="Rooms & suites" title="Pick your view" intro="Prices update live for the dates you search." />
          <Button to="/rooms" variant="outline">All rooms <ArrowRight size={16} /></Button>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {picks.map((r, n) => (
            <Reveal key={r.id} delay={n * 0.08}>
              <RoomCard room={r} layout="col" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Facilities() {
  return (
    <section className="bg-deep py-24 text-shell">
      <div className="container-x grid gap-14 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <SectionTitle light eyebrow="At the hotel" title="Everything is a few steps from the sea" />
          <img src="./images/spa-bath.webp" alt="Olive Spa" className="mt-10 aspect-[4/3] w-full rounded-3xl object-cover" loading="lazy" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {facilities.map((f, n) => {
            const Icon = facilityIcons[n];
            return (
              <Reveal key={f.title} delay={(n % 2) * 0.06}>
                <div className="h-full rounded-3xl border border-shell/10 p-7 transition hover:border-gold/40 hover:bg-shell/5">
                  <Icon className="text-gold" />
                  <h3 className="mt-5 font-display text-2xl">{f.title}</h3>
                  <p className="mt-2 text-shell/65">{f.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ExperiencesPreview() {
  return (
    <section className="container-x py-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionTitle eyebrow="Experiences" title="Days you'll talk about" />
        <Button to="/experiences" variant="outline">Book an experience <ArrowRight size={16} /></Button>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {experiences.slice(0, 3).map((e, n) => (
          <Reveal key={e.id} delay={n * 0.08}>
            <Link to={`/experiences#${e.id}`} className="group block overflow-hidden rounded-3xl bg-white shadow-card">
              <div className="aspect-[4/3] overflow-hidden">
                <img src={e.image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
              </div>
              <div className="p-6">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-sea">{e.category} · {e.duration}</p>
                <h3 className="mt-2 font-display text-2xl">{e.title}</h3>
                <p className="mt-1 text-sm text-mist">From {money(e.price)} {e.perGroup ? "per couple" : "per person"}</p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function OffersStrip() {
  return (
    <section className="bg-sand py-24">
      <div className="container-x">
        <SectionTitle center eyebrow="Book direct" title="Offers you won't find elsewhere" />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {offers.map((o, n) => (
            <Reveal key={o.id} delay={n * 0.06}>
              <Link to="/offers" className="group relative block aspect-[3/4] overflow-hidden rounded-3xl text-shell">
                <img src={o.image} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-deep/90 via-deep/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-deep">{o.badge}</span>
                  <h3 className="mt-3 font-display text-2xl">{o.title}</h3>
                  <p className="mt-1 text-sm text-shell/80">{o.text}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="container-x py-24">
      <SectionTitle center eyebrow="Guest stories" title="Rated 9.4 by 1,200 guests" />
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {testimonials.map((t, n) => (
          <Reveal key={t.name} delay={n * 0.08}>
            <figure className="card flex h-full flex-col p-8">
              <Quote className="text-gold" size={30} />
              <blockquote className="mt-4 flex-1 font-display text-xl leading-snug">“{t.text}”</blockquote>
              <figcaption className="mt-8 flex items-center gap-4">
                <img src={t.image} alt="" className="h-12 w-12 rounded-full object-cover" loading="lazy" />
                <div>
                  <p className="font-semibold">{t.name} <span className="font-normal text-mist">· {t.from}</span></p>
                  <p className="flex text-gold" aria-label={`${t.rating} out of 5`}>{Array.from({ length: t.rating }, (_, k) => <Star key={k} size={14} fill="currentColor" />)}</p>
                </div>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Location() {
  return (
    <section className="bg-deep py-24 text-shell">
      <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <SectionTitle light eyebrow="Getting here" title="Closer than you think" />
          <ul className="mt-8 space-y-5">
            <li className="flex gap-4"><MapPin className="shrink-0 text-gold" /><span>{site.address}</span></li>
            <li className="flex gap-4"><Ship className="shrink-0 text-gold" /><span><b>Corfu ferry</b> 35 minutes, then a 5 minute pick-up from the port.</span></li>
            <li className="flex gap-4"><Plane className="shrink-0 text-gold" /><span><b>Tirana airport</b> about 4 hours by private transfer, which we can arrange.</span></li>
          </ul>
          <Button to="/contact" variant="ghostLight" className="mt-10">Plan your journey</Button>
        </div>
        <div className="overflow-hidden rounded-3xl">
          <iframe title="Map of RioRelax in Sarandë" src={site.mapEmbed} className="h-full min-h-[380px] w-full border-0" loading="lazy" />
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Intro />
      <FeaturedRooms />
      <Facilities />
      <ExperiencesPreview />
      <OffersStrip />
      <Testimonials />
      <Location />
    </>
  );
}
