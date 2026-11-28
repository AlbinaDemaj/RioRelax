import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { addDaysIso, code, todayIso } from "../lib/utils";

/*
 * All state is persisted to localStorage, so bookings survive a reload and the
 * staff dashboard (even in another tab) works on the same data. No server.
 */

const KEY = "riorelax:v1";

const defaultSearch = () => {
  const checkIn = addDaysIso(todayIso(), 14);
  return { checkIn, checkOut: addDaysIso(checkIn, 3), adults: 2, children: 0 };
};

const initial = () => ({
  search: defaultSearch(),
  bookings: [],
  experienceBookings: [],
  messages: [],
  subscribers: [],
  overrides: {}, // { roomId: { base } }
  blocks: {}, // { roomId: ["YYYY-MM-DD", ...] }
  profile: {},
});

const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial();
    const saved = { ...initial(), ...JSON.parse(raw) };
    // A remembered search in the past is useless; start a fresh one.
    if (saved.search.checkIn < todayIso()) saved.search = defaultSearch();
    return saved;
  } catch {
    return initial();
  }
};

function reducer(state, action) {
  switch (action.type) {
    case "hydrate":
      return action.state;
    case "search":
      return { ...state, search: { ...state.search, ...action.search } };

    case "booking/create":
      return { ...state, bookings: [action.booking, ...state.bookings] };
    case "booking/import":
      return { ...state, bookings: [...state.bookings, action.booking].sort((a, b) => b.createdAt - a.createdAt) };
    case "booking/update":
      return {
        ...state,
        bookings: state.bookings.map((b) =>
          b.id === action.id
            ? { ...b, ...action.patch, updatedAt: Date.now(), log: [...(b.log || []), { at: Date.now(), text: action.log || "Updated" }] }
            : b
        ),
      };

    case "experience/book":
      return { ...state, experienceBookings: [action.booking, ...state.experienceBookings] };
    case "experience/update":
      return {
        ...state,
        experienceBookings: state.experienceBookings.map((b) => (b.id === action.id ? { ...b, ...action.patch } : b)),
      };

    case "message/send":
      return { ...state, messages: [action.message, ...state.messages] };
    case "message/read":
      return { ...state, messages: state.messages.map((m) => (m.id === action.id ? { ...m, read: true } : m)) };
    case "message/delete":
      return { ...state, messages: state.messages.filter((m) => m.id !== action.id) };
    case "subscribe":
      return state.subscribers.some((s) => s.email === action.email)
        ? state
        : { ...state, subscribers: [{ email: action.email, at: Date.now() }, ...state.subscribers] };

    case "rate/set":
      return { ...state, overrides: { ...state.overrides, [action.roomId]: { ...state.overrides[action.roomId], ...action.patch } } };
    case "rate/reset":
      return { ...state, overrides: {} };
    case "block/toggle": {
      const cur = new Set(state.blocks[action.roomId] || []);
      for (const d of action.dates) (action.on ? cur.add(d) : cur.delete(d));
      return { ...state, blocks: { ...state.blocks, [action.roomId]: [...cur].sort() } };
    }

    case "profile/save":
      return { ...state, profile: { ...state.profile, ...action.profile } };
    case "demo/reset":
      return initial();
    default:
      return state;
  }
}

const StoreContext = createContext(null);
const ToastContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const skipSave = useRef(false);

  useEffect(() => {
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== KEY) return;
      skipSave.current = true;
      dispatch({ type: "hydrate", state: load() });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // The slice availability functions need.
  const inventory = useMemo(
    () => ({ bookings: state.bookings, blocks: state.blocks, overrides: state.overrides }),
    [state.bookings, state.blocks, state.overrides]
  );

  const value = useMemo(() => ({ state, dispatch, inventory }), [state, inventory]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
export const newBookingId = () => `RR-${code(6)}`;
export const newRef = () => code(6);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, tone = "default") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`animate-fade-in rounded-full px-5 py-3 text-sm font-medium shadow-lift ${t.tone === "error" ? "bg-coral text-shell" : "bg-deep text-shell"}`}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
