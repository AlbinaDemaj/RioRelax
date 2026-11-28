export const site = {
  name: "RioRelax",
  tagline: "Boutique beach resort",
  address: "Rruga Butrinti 41, Sarandë 9701, Albania",
  phone: "+355 69 400 2180",
  phoneHref: "tel:+355694002180",
  email: "stay@riorelax.example",
  checkIn: "15:00",
  checkOut: "11:00",
  mapEmbed:
    "https://www.openstreetmap.org/export/embed.html?bbox=19.9930%2C39.8600%2C20.0170%2C39.8720&layer=mapnik&marker=39.8661%2C20.0050",
  mapLink: "https://www.openstreetmap.org/?mlat=39.8661&mlon=20.0050#map=16/39.8661/20.0050",
};

const img = (n) => `./images/${n}.webp`;

/*
 * Room types. `base` is the nightly price in euros for two adults in shoulder
 * season; `inventory` is how many rooms of that type the hotel has.
 */
export const rooms = [
  {
    id: "superior-double",
    name: "Superior Double",
    short: "Bright, calm and close to the gardens.",
    description:
      "A light-filled room on the garden side with a queen bed, rain shower and a writing desk by the window. Ideal for a city-and-beach weekend.",
    images: [img("room-superior-double"), img("room-door"), img("service-breakfast")],
    size: 28,
    beds: "Queen bed",
    view: "garden",
    maxAdults: 2,
    maxGuests: 2,
    base: 140,
    inventory: 10,
    amenities: ["Rain shower", "Air conditioning", "Smart TV", "Nespresso", "Free Wi-Fi", "Safe"],
  },
  {
    id: "azure-deluxe",
    name: "Azure Deluxe Sea View",
    short: "Wake up to the Ionian from your bed.",
    description:
      "Our most requested room. A king bed faces floor-to-ceiling windows over the bay, with a balcony for morning coffee and a sofa bed for a third guest.",
    images: [img("room-azure-deluxe"), img("hero-sea-dining"), img("guest-robe")],
    size: 34,
    beds: "King bed + sofa bed",
    view: "sea",
    maxAdults: 3,
    maxGuests: 3,
    base: 210,
    inventory: 8,
    popular: true,
    amenities: ["Sea view", "Balcony", "Bathtub", "Air conditioning", "Minibar", "Nespresso", "Free Wi-Fi"],
  },
  {
    id: "stone-loft",
    name: "Old Town Stone Loft",
    short: "Exposed stone, beams and character.",
    description:
      "In the restored 19th-century wing: hand-laid stone walls, timber beams and antique doors turned into a headboard. Quiet, cool and full of character.",
    images: [img("room-stone-loft"), img("room-living"), img("service-room-dining")],
    size: 40,
    beds: "King bed",
    view: "old town",
    maxAdults: 2,
    maxGuests: 3,
    base: 190,
    inventory: 4,
    amenities: ["Historic wing", "Walk-in shower", "Air conditioning", "Record player", "Minibar", "Free Wi-Fi"],
  },
  {
    id: "classic-suite",
    name: "Classic Suite",
    short: "A separate living room for longer stays.",
    description:
      "A bedroom and a separate living room with a dining table, two bathrooms and partial sea views. Made for families and stays of a week or more.",
    images: [img("room-classic-suite"), img("room-living"), img("service-breakfast")],
    size: 55,
    beds: "King bed + 2 sofa beds",
    view: "partial sea",
    maxAdults: 3,
    maxGuests: 4,
    base: 320,
    inventory: 4,
    amenities: ["Living room", "Two bathrooms", "Dining table", "Partial sea view", "Bathtub", "Minibar", "Free Wi-Fi"],
  },
  {
    id: "honeymoon-suite",
    name: "Honeymoon Suite",
    short: "Champagne on arrival, adults only.",
    description:
      "Canopied bed, in-room jacuzzi and a private terrace over the water. Arrive to chilled champagne and strawberries; breakfast can be served in bed at any hour.",
    images: [img("room-honeymoon"), img("hero-villa-balcony"), img("spa-bath")],
    size: 48,
    beds: "Super-king canopy bed",
    view: "sea",
    maxAdults: 2,
    maxGuests: 2,
    base: 360,
    inventory: 2,
    adultsOnly: true,
    amenities: ["Sea view terrace", "Jacuzzi", "Champagne on arrival", "Breakfast in bed", "Bose speaker", "Free Wi-Fi"],
  },
  {
    id: "grand-villa",
    name: "Grand Villa Suite",
    short: "Your own terrace, plunge pool and butler.",
    description:
      "Our largest space: a villa with a wraparound terrace, plunge pool and outdoor daybeds, a living room and a dedicated butler from arrival to departure.",
    images: [img("room-grand-suite"), img("hero-villa-balcony"), img("hero-lounger")],
    size: 80,
    beds: "King bed + twin room",
    view: "sea",
    maxAdults: 4,
    maxGuests: 4,
    base: 520,
    inventory: 2,
    popular: true,
    amenities: ["Plunge pool", "Wraparound terrace", "Butler service", "Two bedrooms", "Sea view", "Free minibar", "Free Wi-Fi"],
  },
];

export const findRoom = (id) => rooms.find((r) => r.id === id);

/* Meal plans add a price per guest per night; children pay half. */
export const mealPlans = [
  { id: "room", label: "Room only", perAdult: 0, note: "Breakfast can be added on the day for €26." },
  { id: "bb", label: "Bed & breakfast", perAdult: 22, note: "Buffet and à la carte breakfast on the sea terrace." },
  { id: "hb", label: "Half board", perAdult: 48, note: "Breakfast and a three-course dinner each evening." },
];

export const rateTypes = [
  { id: "flex", label: "Flexible", discount: 0, note: "Free cancellation until 48 hours before arrival. Pay at the hotel." },
  { id: "nonref", label: "Non-refundable", discount: 0.12, note: "Save 12%. Paid now and not refundable." },
];

export const EXTRA_GUEST = 35; // per night, for each guest beyond two
export const TOURIST_TAX = 1.5; // per adult per night

/* Season multipliers by month (0 = January). */
export const seasons = [
  { months: [10, 11, 0, 1, 2], label: "Low season", factor: 0.8 },
  { months: [3, 4, 9], label: "Shoulder season", factor: 1 },
  { months: [5, 8], label: "High season", factor: 1.25 },
  { months: [6, 7], label: "Peak season", factor: 1.55, minStay: 3 },
];
export const WEEKEND_FACTOR = 1.15; // Friday and Saturday nights

export const extras = [
  { id: "transfer-tia", label: "Airport transfer from Tirana (TIA)", price: 95, unit: "stay", note: "Private car, about 4 hours, water and Wi-Fi on board." },
  { id: "transfer-ferry", label: "Pick-up from the Corfu ferry port", price: 25, unit: "stay", note: "Five minutes away; we meet you at arrivals." },
  { id: "early-checkin", label: "Early check-in from 10:00", price: 30, unit: "stay" },
  { id: "late-checkout", label: "Late check-out until 16:00", price: 40, unit: "stay" },
  { id: "romance", label: "Romance package", price: 85, unit: "stay", note: "Champagne, flowers, petals and chocolate on arrival." },
  { id: "spa-access", label: "Spa & thermal circuit", price: 25, unit: "person", note: "Daily access for every adult." },
  { id: "parking", label: "Valet parking", price: 15, unit: "night" },
];

export const experiences = [
  {
    id: "signature-massage",
    title: "Signature Olive Massage",
    category: "Spa",
    duration: "60 min",
    price: 85,
    capacity: 3,
    times: ["10:00", "11:30", "14:00", "15:30", "17:00", "18:30"],
    image: img("spa-bath"),
    blurb: "Warm Albanian olive oil, long strokes and a scalp massage that ends with a herbal tea on the terrace.",
  },
  {
    id: "hammam",
    title: "Hammam Ritual",
    category: "Spa",
    duration: "75 min",
    price: 70,
    capacity: 2,
    times: ["10:30", "13:00", "16:00", "18:00"],
    image: img("guest-robe"),
    blurb: "Steam, black soap, a kese scrub and a honey mask. The best sleep of your holiday follows.",
  },
  {
    id: "ksamil-boat",
    title: "Ksamil Islands by Boat",
    category: "Sea",
    duration: "4 hours",
    price: 45,
    capacity: 12,
    times: ["10:00", "14:30"],
    image: img("hero-lounger"),
    blurb: "A wooden boat to the twin islands of Ksamil, swimming stops in turquoise coves and fresh fruit on board.",
  },
  {
    id: "butrint",
    title: "Butrint with an Archaeologist",
    category: "Culture",
    duration: "3 hours",
    price: 35,
    capacity: 10,
    times: ["09:00", "16:30"],
    image: img("room-stone-loft"),
    blurb: "2,500 years of history in a UNESCO lagoon park, guided by someone who has actually dug there.",
  },
  {
    id: "wine-tasting",
    title: "Riviera Wine Tasting",
    category: "Dining",
    duration: "90 min",
    price: 40,
    capacity: 8,
    times: ["18:30"],
    image: img("service-room-dining"),
    blurb: "Six wines from Albanian growers, from Shesh i Bardhë to Kallmet, with local cheeses and honey.",
  },
  {
    id: "private-dinner",
    title: "Private Dinner on the Pier",
    category: "Dining",
    duration: "2.5 hours",
    price: 120,
    capacity: 1,
    perGroup: true,
    times: ["19:30", "20:30"],
    image: img("hero-sea-dining"),
    blurb: "A table for two at the end of our pier, five courses of the day's catch and a waiter all to yourselves.",
  },
];

export const offers = [
  {
    id: "stay-longer",
    title: "Stay longer, pay less",
    text: "10% off automatically on stays of 5 nights or more.",
    badge: "Automatic",
    image: img("hero-lounger"),
  },
  {
    id: "early-bird",
    title: "Early bird",
    text: "Book 45 days or more before arrival and save 12%. Applied at checkout.",
    badge: "Automatic",
    image: img("room-azure-deluxe"),
  },
  {
    id: "riviera10",
    title: "Riviera welcome",
    text: "First stay with us? Use code RIVIERA10 for 10% off any room.",
    badge: "Code RIVIERA10",
    image: img("hero-sea-dining"),
  },
  {
    id: "honeymoon",
    title: "Honeymoon escape",
    text: "Honeymoon Suite, half board and a private pier dinner. Use code HONEYMOON for 15% off.",
    badge: "Code HONEYMOON",
    image: img("room-honeymoon"),
  },
];

export const promoCodes = {
  RIVIERA10: { percent: 10, label: "Riviera welcome: 10% off" },
  HONEYMOON: { percent: 15, label: "Honeymoon escape: 15% off", rooms: ["honeymoon-suite"] },
  STAFF25: { percent: 25, label: "Friends & family: 25% off", minNights: 2 },
};

export const facilities = [
  { title: "Private beach", text: "Sun loungers, parasols and towel service on our own pebble cove." },
  { title: "Infinity pool", text: "A saltwater pool that falls away into the bay, heated April to October." },
  { title: "Olive Spa", text: "Hammam, sauna, thermal circuit and five treatment rooms." },
  { title: "Sea Terrace restaurant", text: "Breakfast until noon, grilled fish at night and a serious Albanian wine list." },
  { title: "Concierge", text: "Boats, cars, guides and tables booked before you finish asking." },
  { title: "Kids' corner", text: "Supervised games and crafts from 10:00 to 17:00 in summer." },
];

export const testimonials = [
  { name: "Lena W.", from: "Munich", image: img("guest-lena"), text: "The Azure Deluxe view stopped us in the doorway. Staff remembered our coffee order by day two.", rating: 5 },
  { name: "Marcus T.", from: "London", image: img("guest-marcus"), text: "Booked direct, changed our dates online in a minute, and the boat trip to Ksamil was the highlight of our summer.", rating: 5 },
  { name: "Kwame A.", from: "Accra", image: img("guest-kwame"), text: "The Grand Villa felt like our own house on the sea. The butler arranged everything, including a birthday cake.", rating: 5 },
];

export const gallery = [
  { src: img("hero-sea-dining"), alt: "Breakfast table looking over the bay" },
  { src: img("room-azure-deluxe"), alt: "Azure Deluxe room" },
  { src: img("hero-villa-balcony"), alt: "Grand Villa balcony" },
  { src: img("spa-bath"), alt: "Olive Spa bath" },
  { src: img("room-stone-loft"), alt: "Old Town Stone Loft" },
  { src: img("service-breakfast"), alt: "In-room breakfast" },
  { src: img("hero-lounger"), alt: "Sun lounger with a view" },
  { src: img("room-honeymoon"), alt: "Honeymoon Suite with champagne" },
  { src: img("room-classic-suite"), alt: "Classic Suite bedroom" },
  { src: img("concierge"), alt: "Concierge desk" },
  { src: img("room-living"), alt: "Suite living room" },
  { src: img("room-grand-suite"), alt: "Grand Villa bedroom" },
];

export const faqs = [
  { q: "What time are check-in and check-out?", a: "Check-in is from 15:00 and check-out is until 11:00. Early check-in and late check-out can be added to your booking." },
  { q: "How do I get to RioRelax?", a: "Fly to Tirana (about 4 hours by car) or Corfu, then take the 35-minute ferry to Sarandë. We can arrange both transfers." },
  { q: "Can I cancel my booking?", a: "Flexible rates can be cancelled free of charge until 48 hours before arrival from the Manage booking page. Non-refundable rates are charged at booking." },
  { q: "Is breakfast included?", a: "It depends on the meal plan you choose. Room-only guests can add breakfast on the day for €26." },
  { q: "Do you welcome children?", a: "Yes, everywhere except the Honeymoon Suite. Cots are free and children's meals are half price on meal plans." },
  { q: "Is there parking?", a: "Yes, valet parking is €15 per night and can be added when you book." },
];
