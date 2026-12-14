# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users:** Residents and shoppers in **Nirgua, Yaracuy, Venezuela** (urban center and nearby rural communities including Salom, Hato Viejo, Temerla, El Corozo / La Chapa, and La Lagunita / San Vicente) ordering groceries, fast food, pharmacy items, bakery goods, meats, hardware, or booking local rides.
- **Situation:** Ordering from low- and mid-range Android smartphones (mobile browser or Android WebView/APK wrapper) over variable mobile data, often preferring cash or local mobile bank transfers on delivery rather than online card payments.
- **Job:** Find everyday products or book a Moto/Carro ride quickly, confirm real pricing or request unlisted items, track the courier live, and pay safely upon arrival.

## Product Purpose

**Pedidos Flash Nirgua** (`appcliente`) is the customer-facing superapp for hyper-local delivery and on-demand transport in Nirgua. It unifies multi-category local shopping, custom errand fulfillment ("Encargo Especial"), voice/photo shopping-list capture, and GPS-based Moto Flash / Carro Flash rides. Success means customers can complete orders or book rides effortlessly on modest Android devices, see transparent totals and live courier status, and pay on delivery with full confidence.

## Positioning

- **Pay on delivery with official store-receipt transparency:** Customers never enter card numbers or bank passwords in the app. Payment happens on delivery (Pago Móvil at the official BCV rate or cash in USD/Bs), and couriers are required to photograph and submit the official store receipt to the system/admin before completing delivery so customers pay the real commerce price.
- **Built for Nirgua's geography and habits:** Covers both urban Nirgua (distance-based pricing) and rural routes (such as Salom GeoJSON polygon pricing), paired with direct WhatsApp coordination fallback (`+58 426-2566854`).

## Operating Context

- **Device & runtime environment:** Mobile-first web application wrapped/optimized for Android WebView/APK (`#android-phone-shell`, camera/lifecycle cart persistence) and mobile browsers on low/mid-range phones over mobile data.
- **Ecosystem:** Client frontend (`appcliente`) connected to PocketBase (via Cloudflare Worker), Firebase Realtime Database, admin (`appadmi`), driver (`appchoferes`), and WhatsApp automation (`bot.js`).
- **Core customer workflows:**
  1. Sign in with Venezuelan phone + 4-digit PIN or browse immediately as Guest.
  2. Browse 10 retail/food/service categories, search, dictate by voice (`es-VE`), scan a written/gallery shopping list via OCR, or submit an unlisted custom errand with an optional photo.
  3. Build a cart (with live `20+` items free-delivery progress), attach GPS or pick a real address on the map, and submit an order (with optional WhatsApp confirmation).
  4. Book Moto Flash or Carro Flash rides by tapping origin/destination on the interactive Leaflet map or choosing rural fixed-rate routes.
  5. Track assigned couriers live via GPS/OSRM ETA, cancel with a reason if needed, rate completed deliveries (1–5 stars), and reorder from purchase history.

## Capabilities and Constraints

- **Confirmed capabilities:**
  - Storefront categories: Víveres & Despensa, Bebidas & Licores, Comida Rápida (affiliated merchants such as Moravos Café + custom restaurant orders), Farmacia 24H (with WhatsApp prescription quote), Carnes & Pollo (with granel gram-weight slider), Charcutería, Panadería, Verduras, Limpieza, and Ferretería.
  - On-demand Transporte Flash (Moto Flash & Carro Flash) with urban/interurban/rural modes, interactive Leaflet map, OSRM route calculation, and Salom polygon detection (`$4.00`).
  - Promotion: orders with more than 20 products unlock `$0.00` delivery in Nirgua.
  - Payment on delivery: Pago Móvil (Banco Provincial `0108` and Banco de Venezuela `0102` using live BCV rate) and Efectivo (with change-needed prompt), plus Zelle/Divisas option on transport.
- **Technical & business constraints:**
  - Vanilla HTML/CSS/JS frontend (`index.html`, `app.js`, `catalogo.js`, `style.css`) using CDN libraries (Tailwind, Leaflet, PocketBase UMD, Tesseract.js, Lucide, Phosphor, Material Symbols); keep payload and runtime overhead friendly for low/mid-range Android phones on mobile data.
  - Venezuelan Spanish (`es-VE`) copy, Venezuelan mobile prefixes (`0414`, `0424`, `0412`, `0416`, `0426`), and USD (`$`) primary pricing with BCV `Bs.` reference when available.
  - Products without a fixed price (`precioBase <= 0`, Farmacia, Ferretería, artisan breads) must clearly show `"A consultar"` / driver-quoted rather than appearing free.
  - Preserve Guest browsing alongside 4-digit PIN accounts, `localStorage` cart/history recovery, and WhatsApp fallback.

## Brand Commitments

- **Brand & sub-brand names:** **Pedidos Flash Nirgua** / **Pedido Flash**, **Transporte Flash**, **Moto Flash**, **Carro Flash**, **Supermercado Flash**.
- **Voice:** Warm, fast, clear, and trustworthy Venezuelan Spanish (`es-VE`).
- **Privacy & trust commitments:** GPS is queried only during active order creation/tracking (never background tracking); official store receipts back custom/retail purchases; no bank passwords or card numbers are ever collected.
- **Support channel:** WhatsApp `+58 426-2566854`.

## Evidence on Hand

- Client application source in `C:\Users\USUARIO\Desktop\bot pedidosflhs\appcliente\`:
  - `index.html` (all app views, modals, auth, checkout, tracking, history)
  - `app.js` (PocketBase/Firebase sync, Leaflet/OSRM maps, OCR, Web Speech API, cart, checkout, tracking)
  - `catalogo.js` (affiliated merchant `moravos` and catalog definitions/metadata helpers)
  - `style.css` (custom styles, animations, reduced-motion rules)
- Verified local image assets in `C:\Users\USUARIO\Desktop\bot pedidosflhs\appcliente\img\`:
  - `img/logo.png`, `img/logo.jfif`, `img/moravos.jpg`, `img/moto.webp`, `img/taxi icon.webp`, `img/1728627033.webp`, `img/bebidas.webp`, `img/comidarap.png`, `img/carniceria.webp`, `img/charcuteria.webp`, `img/ferreteria.webp`, `img/limpieza.jfif`
- Note: Some catalog items reference external image URLs or product images under `img/` with `img/logo.jfif` fallback; do not invent unverified product photos or testimonials.

## Product Principles

1. **Fast on Modest Phones:** Keep interactions lightweight, resilient to interruptions (WebView/mobile data), and easy to navigate with one thumb.
2. **Price & Receipt Honesty:** Show exact USD/BCV totals when fixed, `"A consultar"` when store-quoted, and back purchases with official store receipts on delivery.
3. **Never Dead-End the Shopper:** Combine catalog browsing with voice dictation, photo/text list scanning, custom requests, and WhatsApp fallback so any local errand can be completed.
4. **Local Nirgua Fluency:** Reflect local neighborhoods, rural routes, Venezuelan payment methods, and `es-VE` phrasing natively.

## Accessibility & Inclusion

- Supports alternative input via `es-VE` voice dictation and camera/gallery list scanning for shoppers who prefer not to type long lists.
- Honors `prefers-reduced-motion` in `style.css` and targets outdoor mobile readability with clear status labels and contrast.
