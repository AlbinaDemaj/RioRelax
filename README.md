# RioRelax — boutique beach resort with live booking

![RioRelax home page](preview.webp)

**Live:** https://albinademaj.github.io/RioRelax/

RioRelax is a fictional 38-room resort on the Albanian Riviera in Sarandë. The first version of this project was a static landing page. It has been rebuilt as a complete hotel booking site: guests search live availability, book a room with the options a real hotel offers, manage the booking afterwards and add spa treatments or tours. Staff run the front office from a dashboard.

There is no server. Everything is stored in the browser (`localStorage`), so the site runs on GitHub Pages and every flow can be tried end to end. Payments are simulated.

## What you can do

**Guests**
- **Search availability:** check-in, check-out and guests (adults and children), with minimum stays in peak season.
- **Rooms:** six room types with live nightly prices. Prices follow the season (low, shoulder, high, peak) and are higher on Friday and Saturday nights. Filter by view, show available rooms only, and sort by price or size. Rooms that don't fit the party or are sold out say so.
- **Room page:** photo gallery, amenities, policies and a **price calendar**: click two days to pick a stay and see each night's price and how many rooms are left.
- **Booking:** meal plans (room only, B&B, half board), flexible or non-refundable rate (−12%), extras (transfers, early check-in, late check-out, romance package, spa access, parking), promo codes and automatic offers (5+ nights, early bird 45+ days). There is a full price breakdown with tourist tax, card validation and a confirmation with an `.ics` file.
- **Manage booking:** look it up by booking number and email, change dates (availability and price recalculated), add or remove extras, cancel with the right policy (free until 48 hours before on flexible rates), print the confirmation, and see the booking history.
- **Experiences:** spa treatments, boat trips, guided tours, wine tasting and private dinners, with time slots, spaces left and charge-to-room.
- Offers with copyable codes, My trips, gallery, FAQ, contact form, newsletter and a map.

**Front office** (`/#/admin`, demo PIN `1357`)
- Overview: occupancy tonight, arrivals and departures, in-house guests, revenue booked this month, a 14-night occupancy chart and the next arrivals.
- Bookings: search and filter, check in, check out, no-show or cancel, with full guest details and history.
- Availability grid: rooms left per room type for each night. Click a night to stop or reopen sales.
- Rates: change base prices and see the effect on sample dates straight away.
- Experience bookings, inbox and subscribers, sample data and reset.

## Tech

React 19 · Vite · Tailwind CSS · React Router (hash routing for GitHub Pages) · Framer Motion · Lucide icons

## Project layout

```
app/            source code (Vite project)
  src/data/     rooms, seasons, meal plans, extras, experiences, offers
  src/lib/      pricing, availability, quotes, validation
  src/store/    app state, persistence and cross-tab sync
  src/pages/    public pages and admin/
assets/ images/ index.html 404.html   built site, served by GitHub Pages
```

## Run it locally

```bash
npm run setup     # install dependencies in app/
npm run dev       # http://localhost:5173
npm run build     # rebuild the site into the repository root
```

Photos from [Pexels](https://www.pexels.com/). Built by [Albina Demaj](https://github.com/AlbinaDemaj).
