import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Phone, Mail, Clock } from "lucide-react";
import { Logo } from "./Navbar";
import { useStore, useToast } from "../store/store";
import { site } from "../data/hotel";
import { validators } from "../lib/utils";

export default function Footer() {
  const { dispatch } = useStore();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const subscribe = (e) => {
    e.preventDefault();
    const msg = validators.email(email);
    if (msg) return setError(msg);
    dispatch({ type: "subscribe", email: email.trim().toLowerCase() });
    setEmail("");
    setError("");
    toast("Subscribed. Expect sunshine in your inbox.");
  };

  return (
    <footer className="relative overflow-hidden bg-deep text-shell">
      <img src="./images/hero-lounger.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-15" loading="lazy" />
      <div className="relative">
        <div className="container-x grid gap-10 border-b border-shell/10 py-16 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="font-display text-4xl sm:text-5xl">Postcards from the Riviera</h2>
            <p className="mt-3 max-w-md text-shell/65">Members-only rates, new experiences and the first sunny days of the season. Monthly, never more.</p>
          </div>
          <form onSubmit={subscribe} noValidate className="self-end">
            <div className="flex rounded-full border border-shell/20 bg-shell/5 p-1.5 focus-within:border-gold">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address" className="min-w-0 flex-1 bg-transparent px-4 text-shell outline-none placeholder:text-shell/40" />
              <button type="submit" className="flex h-11 items-center gap-2 rounded-full bg-gold px-5 text-sm font-bold text-deep transition hover:bg-shell">
                Subscribe <ArrowRight size={16} />
              </button>
            </div>
            {error && <p className="mt-2 px-4 text-sm text-gold">{error}</p>}
          </form>
        </div>

        <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-shell/60">
              A 38-room boutique resort on the bay of Sarandë, ten minutes from Butrint and the islands of Ksamil.
            </p>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-shell/75">
              <li className="flex gap-3"><MapPin size={16} className="mt-0.5 shrink-0" />{site.address}</li>
              <li><a href={site.phoneHref} className="flex gap-3 hover:text-shell"><Phone size={16} />{site.phone}</a></li>
              <li><a href={`mailto:${site.email}`} className="flex gap-3 hover:text-shell"><Mail size={16} />{site.email}</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Good to know</h3>
            <ul className="mt-4 space-y-3 text-sm text-shell/75">
              <li className="flex gap-3"><Clock size={16} /> Check-in from {site.checkIn}</li>
              <li className="flex gap-3"><Clock size={16} /> Check-out by {site.checkOut}</li>
              <li>Reception & concierge 24/7</li>
              <li>Open all year</li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Explore</h3>
            <ul className="mt-4 grid grid-cols-2 gap-2 text-sm text-shell/75 sm:grid-cols-1">
              {[
                ["/rooms", "Rooms & suites"],
                ["/experiences", "Spa & experiences"],
                ["/offers", "Special offers"],
                ["/booking", "Manage a booking"],
                ["/trips", "My trips"],
                ["/contact", "FAQ & contact"],
                ["/admin", "Staff login"],
              ].map(([to, label]) => (
                <li key={to}><Link to={to} className="hover:text-shell">{label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="container-x flex flex-col gap-2 border-t border-shell/10 py-6 text-xs text-shell/45 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} RioRelax. A portfolio project by Albina Demaj.</p>
          <p>Demo site: bookings and payments are simulated and stay in your browser.</p>
        </div>
      </div>
    </footer>
  );
}
