import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { PageHeader, Reveal } from "../components/ui";
import { gallery } from "../data/hotel";

export default function Gallery() {
  const [index, setIndex] = useState(null);
  const close = () => setIndex(null);
  const step = useCallback((d) => setIndex((i) => (i + d + gallery.length) % gallery.length), []);

  useEffect(() => {
    if (index === null) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [index, step]);

  return (
    <>
      <PageHeader eyebrow="Gallery" title="A look around" intro="Rooms, the spa, the sea terrace and the view that started it all." image="./images/hero-villa-balcony.webp" />
      <div className="container-x py-14">
        <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
          {gallery.map((g, n) => (
            <Reveal key={g.src} delay={(n % 3) * 0.06} className="mb-5 break-inside-avoid">
              <button type="button" onClick={() => setIndex(n)} className="group block w-full overflow-hidden rounded-3xl" aria-label={`Open ${g.alt}`}>
                <img src={g.src} alt={g.alt} loading="lazy" className="w-full transition duration-700 group-hover:scale-105" />
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {index !== null && (
          <motion.div className="fixed inset-0 z-[80] flex items-center justify-center bg-deep/95 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={gallery[index].alt}>
            <button type="button" onClick={close} className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-full bg-shell/10 text-shell hover:bg-shell/20" aria-label="Close"><X /></button>
            <button type="button" onClick={() => step(-1)} className="absolute left-4 flex h-12 w-12 items-center justify-center rounded-full bg-shell/10 text-shell hover:bg-shell/20" aria-label="Previous"><ChevronLeft /></button>
            <motion.figure key={index} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="max-h-full max-w-5xl">
              <img src={gallery[index].src} alt={gallery[index].alt} className="max-h-[80vh] rounded-2xl object-contain" />
              <figcaption className="mt-4 text-center text-shell/70">{gallery[index].alt} · {index + 1} / {gallery.length}</figcaption>
            </motion.figure>
            <button type="button" onClick={() => step(1)} className="absolute right-4 flex h-12 w-12 items-center justify-center rounded-full bg-shell/10 text-shell hover:bg-shell/20" aria-label="Next"><ChevronRight /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
