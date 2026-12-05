import { db } from "../src/config/database/index.js";

const ENTRY_POLICY = {
  title: "Entry",
  text: "Show your booking confirmation at the door. Each ticket is valid for one person.",
};
const ADULT_ENTRY_POLICY = {
  title: "Entry",
  text: "Show your booking confirmation at the door. Guests must be 18 or older and carry valid ID.",
};
const CHANGES_POLICY = {
  title: "Changes",
  text: "The organiser may change the schedule because of weather or safety reasons. Official announcements are final.",
};

const events = [
  {
    id: "morna-night",
    category: "LIVE_MUSIC",
    title: "Morna Night by the Bay",
    description:
      "An evening of traditional morna with local musicians, right by the water. Arrive early for a table with a view of the bay.",
    eventDate: "2026-12-04",
    location: "Mindelo",
    startTime: "21:00",
    image: "/image/vibe/live-music.jpg",
    venueName: "Bay Terrace",
    venueAddress: "Av. Marginal, Mindelo, São Vicente",
    venueMapUrl:
      "https://www.google.com/maps/search/?api=1&query=Mindelo+Bay+Terrace",
    tickets: [
      { name: "Standard Entry", price: "500 CVE", description: "One entry for the night" },
      { name: "Table for Four", price: "3,000 CVE", description: "Reserved table with a bay view" },
    ],
    highlights: [
      { title: "Live Morna", description: "Traditional morna performed by local musicians." },
      { title: "Sunset Opening", description: "Doors open at sunset with a welcome drink." },
      { title: "Local Food", description: "Cachupa and grilled fish served all evening." },
    ],
    policy: [ENTRY_POLICY, CHANGES_POLICY],
    bookingWhatsapp: "+238 999 00 01",
  },
  {
    id: "acoustic-sessions",
    category: "LIVE_MUSIC",
    title: "Acoustic Sessions",
    description:
      "Relaxed acoustic sets from island artists in an intimate setting, perfect for a quiet night out.",
    eventDate: "2026-12-05",
    location: "Laginha",
    startTime: "20:00",
    image: "/image/vibe/live-music.jpg",
    venueName: "Laginha Courtyard",
    venueAddress: "Praia da Laginha, Mindelo, São Vicente",
    venueMapUrl: "https://www.google.com/maps/search/?api=1&query=Laginha+Mindelo",
    tickets: [
      { name: "Standard Entry", price: "400 CVE", description: "One entry for the night" },
      { name: "Front Row Seat", price: "800 CVE", description: "Reserved seat close to the stage" },
    ],
    highlights: [
      { title: "Island Artists", description: "Unplugged sets from singers and guitarists of São Vicente." },
      { title: "Intimate Setting", description: "A small, quiet space where every note can be heard." },
      { title: "Drinks & Snacks", description: "Light snacks and drinks available throughout the night." },
    ],
    policy: [ENTRY_POLICY, CHANGES_POLICY],
    bookingWhatsapp: "+238 999 00 04",
  },
  {
    id: "street-market",
    category: "EVENTS",
    title: "Waterfront Street Market",
    description:
      "Local crafts, fresh snacks and live street performers along the Mindelo waterfront.",
    eventDate: "2026-12-06",
    location: "Mindelo",
    startTime: "10:00",
    image: "/image/vibe/events.png",
    venueName: "Mindelo Waterfront",
    venueAddress: "Av. Marginal, Mindelo, São Vicente",
    venueMapUrl:
      "https://www.google.com/maps/search/?api=1&query=Mindelo+Waterfront",
    tickets: [
      { name: "Free Entry", price: "0 CVE", description: "Open to everyone, no booking needed" },
    ],
    highlights: [
      { title: "Local Crafts", description: "Handmade jewellery, textiles and art from island makers." },
      { title: "Fresh Snacks", description: "Pastries, fruit and street food from local vendors." },
      { title: "Street Performers", description: "Musicians and performers along the waterfront all day." },
    ],
    policy: [
      {
        title: "Entry",
        text: "Entry is free. Stalls and food are paid for directly with the vendors.",
      },
      CHANGES_POLICY,
    ],
    bookingWhatsapp: "+238 999 00 05",
  },
  {
    id: "rooftop-party",
    category: "NIGHTLIFE",
    title: "Rooftop Party",
    description:
      "Cocktails, DJs and open-air dancing above the city lights of Mindelo.",
    eventDate: "2026-12-11",
    location: "Mindelo",
    startTime: "23:00",
    image: "/image/vibe/nightlife.jpg",
    venueName: "Sky Terrace Mindelo",
    venueAddress: "Rua de Lisboa, Mindelo, São Vicente",
    venueMapUrl:
      "https://www.google.com/maps/search/?api=1&query=Mindelo+Rooftop+Bar",
    tickets: [
      { name: "General Entry", price: "800 CVE", description: "One entry for the night" },
    ],
    highlights: [
      { title: "Open-Air Views", description: "Dance under the sky with the city lights below." },
      { title: "Resident DJs", description: "House and afrobeat sets all night." },
      { title: "Signature Cocktails", description: "A cocktail menu made for the night." },
    ],
    policy: [ADULT_ENTRY_POLICY, CHANGES_POLICY],
    bookingWhatsapp: "+238 999 00 02",
  },
  {
    id: "beach-festival",
    category: "EVENTS",
    title: "Beach Festival",
    description:
      "A full afternoon of music, food stalls and games on the sand, with the sunset as the finale.",
    eventDate: "2026-12-12",
    endDate: "2026-12-13",
    location: "Baía das Gatas",
    startTime: "16:00",
    image: "/image/vibe/events.png",
    venueName: "Baía das Gatas Beach",
    venueAddress: "Baía das Gatas, São Vicente",
    venueMapUrl:
      "https://www.google.com/maps/search/?api=1&query=Ba%C3%ADa+das+Gatas",
    tickets: [
      { name: "Day Pass", price: "300 CVE" },
      { name: "Weekend Pass", price: "500 CVE", description: "Both days" },
    ],
    highlights: [
      { title: "Live Music", description: "Local bands and guest artists on the beach stage." },
      { title: "Beach Sports", description: "Volleyball and football games open to everyone." },
      { title: "Food Stalls", description: "Fresh seafood and regional street food." },
    ],
    policy: [
      {
        title: "Entry",
        text: "Show your booking confirmation at the gate. Day Passes are valid for one day only; Weekend Passes cover both days.",
      },
      CHANGES_POLICY,
    ],
    bookingWhatsapp: "+238 999 00 03",
  },
  {
    id: "dj-night",
    category: "NIGHTLIFE",
    title: "DJ Night",
    description: "Resident DJs keep the dance floor going until the early hours.",
    eventDate: "2026-12-05",
    location: "Laginha",
    startTime: "00:00",
    image: "/image/vibe/nightlife.jpg",
    venueName: "Laginha Club",
    venueAddress: "Praia da Laginha, Mindelo, São Vicente",
    venueMapUrl:
      "https://www.google.com/maps/search/?api=1&query=Laginha+Club+Mindelo",
    tickets: [
      { name: "General Entry", price: "600 CVE", description: "One entry for the night" },
      { name: "VIP Entry", price: "1,500 CVE", description: "Priority entry and a reserved area" },
    ],
    highlights: [
      { title: "Resident DJs", description: "Non-stop sets from the club's resident DJs." },
      { title: "Late-Night Dancing", description: "The dance floor stays open until the early hours." },
      { title: "Full Bar", description: "Cocktails, beer and soft drinks all night." },
    ],
    policy: [ADULT_ENTRY_POLICY, CHANGES_POLICY],
    bookingWhatsapp: "+238 999 00 06",
  },
] as const;

const run = async (): Promise<void> => {
  for (const event of events) {
    const { eventDate, ...rest } = event;
    const endDate = "endDate" in event ? new Date(event.endDate) : null;

    await db.event.upsert({
      where: { id: event.id },
      update: {},
      create: {
        ...rest,
        eventDate: new Date(eventDate),
        endDate,
        city: "mindelo",
        status: "PUBLISHED",
        tickets: JSON.parse(JSON.stringify(event.tickets)),
        highlights: JSON.parse(JSON.stringify(event.highlights)),
        policy: JSON.parse(JSON.stringify(event.policy)),
      },
    });
  }

  console.log("Seeded mock events");
};

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });