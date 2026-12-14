# SwiftRoute — Courier & Logistics Website

An original fictional logistics/courier company website for Bangladesh, built as a static HTML/CSS/JS project (GitHub Pages compatible). Deep navy/teal design with an amber accent, route-line motifs, status pills and a shipment timeline. Prices in ৳ (BDT).

## Pages
- `index.html` — hero with tracking-number search, services, stats, how it works, coverage cities (tap for hub details), popular-route pricing, testimonials, CTA.
- `track.html` — enter a tracking ID for the full shipment view: SVG route map with hubs, status timeline, progress bar, ETA, sender/receiver and package details. Six seeded shipments (SR-884120 … SR-884125) are listed as tappable tracking IDs; unknown IDs show a clear error state.
- `ship.html` — book a shipment: sender/receiver, city selects with swap, package type/weight/dimensions (volumetric weight), Standard/Express/Same-Day service levels, COD amount, insurance toggle, pickup date/time, saved-address picker, live price summary, full validation, and a confirmation modal with tracking ID and printable shipping label.
- `pricing.html` — route rate table plus an interactive calculator (route, weight slider, service level, COD, insurance) that deep-links into booking.
- `services.html` — parcel, document, freight, cash on delivery, warehousing and international service sections with photography.
- `dashboard.html` — account area: my shipments with search/status filter/sort and cancellation, address book CRUD, notifications with unread badge, profile editing, notification preferences and password change.
- `login.html`, `signup.html`, `forgot.html` — local accounts; passwords stored only as salted SHA-256 hashes in localStorage, session persisted, guest bookings claimed on login. Password reset verifies the registered mobile number.
- `about.html`, `contact.html` (validated form with confirmation), `faq.html` (searchable accordion).

## Shared files
- `style.css` — navy/teal/amber theme, dark/light toggle (persisted), fully responsive with mobile nav, toasts and modals.
- `data.js` — cities with coordinates/hubs, services, rate engine (distance bands, per-kg, service multipliers, COD 1%, insurance 0.5%), seeded shipments, testimonials, FAQs.
- `app.js` — all interactivity; every button and form works, state persists in localStorage under the `sr_` prefix.

## Images
Real logistics photography from Pexels, downloaded into `images/` (no hotlinking). See `images/SOURCES.md` for photo IDs, source URLs and license note.
