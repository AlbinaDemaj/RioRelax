import { useMemo, useState } from "react";
import { SlidersHorizontal, Info } from "lucide-react";
import { PageHeader, Empty } from "../components/ui";
import { SearchBar, RoomCard } from "../components/Stay";
import { useStore } from "../store/store";
import { rooms } from "../data/hotel";
import { fitsGuests, fmtDate, nightlyPrice, seasonOf, stayAvailability, stayNights, stayProblem } from "../lib/utils";

export default function Rooms() {
  const { state, inventory } = useStore();
  const { checkIn, checkOut, adults, children } = state.search;
  const [view, setView] = useState("all");
  const [sort, setSort] = useState("recommended");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const problem = stayProblem(checkIn, checkOut);

  const list = useMemo(() => {
    let out = rooms.map((r) => {
      const fits = fitsGuests(r, adults, children);
      const avail = problem ? 0 : stayAvailability(r, checkIn, checkOut, inventory).min;
      const avgPrice = problem ? r.base : stayNights(checkIn, checkOut).reduce((s, d) => s + nightlyPrice(r, d, state.overrides), 0) / stayNights(checkIn, checkOut).length;
      return { room: r, bookable: fits && avail > 0, avgPrice };
    });
    if (view === "sea") out = out.filter((x) => x.room.view.includes("sea"));
    if (onlyAvailable) out = out.filter((x) => x.bookable);
    if (sort === "price-asc") out.sort((a, b) => a.avgPrice - b.avgPrice);
    if (sort === "price-desc") out.sort((a, b) => b.avgPrice - a.avgPrice);
    if (sort === "size") out.sort((a, b) => b.room.size - a.room.size);
    if (sort === "recommended") out.sort((a, b) => Number(b.bookable) - Number(a.bookable));
    return out;
  }, [adults, children, checkIn, checkOut, inventory, onlyAvailable, problem, sort, state.overrides, view]);

  const seasonsInStay = problem ? [] : [...new Set(stayNights(checkIn, checkOut).map((d) => seasonOf(d).label))];
  const bookableCount = list.filter((x) => x.bookable).length;

  return (
    <>
      <PageHeader eyebrow="Rooms & suites" title="Find your room" intro="Live prices and availability for your dates. Every room includes Wi-Fi, beach towels and the pool." image="./images/room-grand-suite.webp" />
      <div className="relative z-10 -mt-10">
        <div className="container-x">
          <SearchBar onSearched={() => window.scrollTo({ top: 380, behavior: "smooth" })} />
        </div>
      </div>

      <section className="container-x py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-mist">
            {problem ? (
              <span className="text-coral">{problem}</span>
            ) : (
              <>
                <b className="text-deep">{bookableCount} of {rooms.length}</b> room types available · {fmtDate(checkIn)} → {fmtDate(checkOut)} · {adults + children} guests
              </>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal size={16} className="text-mist" />
            {[["all", "All views"], ["sea", "Sea view"]].map(([id, label]) => (
              <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${view === id ? "border-sea bg-sea text-shell" : "border-deep/15 bg-white hover:border-deep/40"}`}>
                {label}
              </button>
            ))}
            <label className="flex items-center gap-2 rounded-full border border-deep/15 bg-white px-4 py-2 text-sm font-semibold">
              <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} className="accent-[#1D6A73]" /> Available only
            </label>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort rooms" className="h-10 rounded-full border border-deep/15 bg-white px-4 text-sm font-semibold">
              <option value="recommended">Recommended</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="size">Largest first</option>
            </select>
          </div>
        </div>
        {seasonsInStay.length > 0 && (
          <p className="mt-4 flex items-center gap-2 text-sm text-mist">
            <Info size={14} /> Your dates fall in {seasonsInStay.join(" and ").toLowerCase()}. Friday and Saturday nights are 15% higher.
          </p>
        )}

        <div className="mt-8 space-y-6">
          {list.length === 0 ? (
            <Empty title="No rooms match" text="Try other dates, fewer guests or remove a filter." />
          ) : (
            list.map(({ room }) => <RoomCard key={room.id} room={room} />)
          )}
        </div>
      </section>
    </>
  );
}
