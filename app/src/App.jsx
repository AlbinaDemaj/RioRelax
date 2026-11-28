import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Rooms from "./pages/Rooms";
import Room from "./pages/Room";
import Book from "./pages/Book";
import Manage from "./pages/Manage";
import Experiences from "./pages/Experiences";
import Offers from "./pages/Offers";
import Gallery from "./pages/Gallery";
import Contact from "./pages/Contact";
import Trips from "./pages/Trips";
import NotFound from "./pages/NotFound";

// The staff dashboard is only downloaded when someone opens it.
const Admin = lazy(() => import("./pages/admin/Admin"));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");
  return (
    <>
      <ScrollToTop />
      {!isAdmin && <Navbar />}
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/rooms/:id" element={<Room />} />
          <Route path="/book/:roomId" element={<Book />} />
          <Route path="/booking" element={<Manage />} />
          <Route path="/booking/:id" element={<Manage />} />
          <Route path="/experiences" element={<Experiences />} />
          <Route path="/offers" element={<Offers />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/trips" element={<Trips />} />
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-deep text-shell">Loading…</div>}>
                <Admin />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
    </>
  );
}
