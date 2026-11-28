import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu as MenuIcon, X, Phone } from "lucide-react";
import { site } from "../data/hotel";

const links = [
  { to: "/rooms", label: "Rooms & Suites" },
  { to: "/experiences", label: "Experiences" },
  { to: "/offers", label: "Offers" },
  { to: "/gallery", label: "Gallery" },
  { to: "/contact", label: "Contact" },
];

export function Logo({ light }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="RioRelax — home">
      <svg viewBox="0 0 40 24" className="h-6 w-10" aria-hidden="true">
        <path d="M2 16c5-5 8-5 12 0s8 5 12 0 8-5 12 0" fill="none" stroke="#C9A45C" strokeWidth="3" strokeLinecap="round" />
        <path d="M2 8c5-5 8-5 12 0s8 5 12 0 8-5 12 0" fill="none" stroke={light ? "#FAF7F1" : "#1D6A73"} strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className={`font-display text-2xl font-semibold tracking-tight ${light ? "text-shell" : "text-deep"}`}>
        Rio<span className="italic">Relax</span>
      </span>
    </Link>
  );
}

export default function Navbar() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const light = !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "bg-shell/90 shadow-[0_1px_0_rgba(14,36,51,.08)] backdrop-blur-xl" : ""}`}>
      <div className="container-x flex h-20 items-center justify-between gap-6">
        <Logo light={light} />
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-semibold transition ${
                  isActive ? (light ? "bg-shell/15 text-shell" : "bg-deep/5 text-deep") : light ? "text-shell/80 hover:text-shell" : "text-deep/70 hover:text-deep"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={site.phoneHref} className={`hidden items-center gap-2 px-3 text-sm font-semibold xl:flex ${light ? "text-shell/80" : "text-deep/70"}`}>
            <Phone size={15} /> {site.phone}
          </a>
          <NavLink to="/trips" className={`hidden rounded-full px-4 py-2 text-sm font-semibold md:block ${light ? "text-shell/80 hover:text-shell" : "text-deep/70 hover:text-deep"}`}>
            My trips
          </NavLink>
          <Link
            to="/rooms"
            className={`flex h-11 items-center rounded-full px-5 text-sm font-semibold transition ${light ? "bg-shell text-deep hover:bg-white" : "bg-sea text-shell hover:bg-sea-dark"}`}
          >
            Book now
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={`flex h-11 w-11 items-center justify-center rounded-full lg:hidden ${light ? "text-shell" : "text-deep"}`}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X /> : <MenuIcon />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-deep/10 bg-shell lg:hidden">
            <div className="container-x flex flex-col py-4">
              {[...links, { to: "/trips", label: "My trips" }, { to: "/booking", label: "Manage a booking" }].map((l) => (
                <NavLink key={l.to} to={l.to} className={({ isActive }) => `border-b border-deep/5 py-4 font-display text-3xl ${isActive ? "text-sea" : "text-deep"}`}>
                  {l.label}
                </NavLink>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
