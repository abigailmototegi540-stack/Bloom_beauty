# Development decisions
Phases 1–3: separate React and Express apps; PostgreSQL relational schema and overlap constraint; public read-only catalogue, generic errors and parameterized queries. Fictional seed data. Preserve main and Node gitignore.
Phase 4: migrate homepage sections and provisional Unsplash images; same-origin Vite proxy avoids permissive CORS. Booking uses server-derived price and duration, transaction and database overlap constraint. Demo hours Monday–Saturday 09:00–17:00 CAT, half-hour starts, 90-day horizon. All active staff provisionally eligible for all services. Pending bookings reserve time. No email confirmation or payment. Public writes must not be deployed before abuse controls and privacy review. Tests written; runtime and visual verification pending.

Phase 5: protected admin routes use a temporary environment bearer token (minimum 32 characters, constant-time digest comparison, no browser persistence). Dashboard lists latest 100 appointments/customers, catalogue and staff; permits controlled status transitions and service edits. Completed value is not payment revenue. No staff schedule editing, user accounts, session management, pagination or production abuse controls yet. Keep local only until security phase. Tests written, not executed.

Phase 5 visual refinement: preserve ivory, sage and brown; add forest green #365C46, leaf green #52765B and mist #E4EBDF. Organic radial-gradient accents across public sections, booking and admin views avoid extra assets and keep controls unobstructed. Hero photography retained. Browser and contrast verification pending.

Phase 6 initial security: replace temporary bearer token with salted scrypt password hashes, database-backed hashed random session tokens, eight-hour expiry, HttpOnly SameSite Strict cookies and logout revocation. Exact origin checks on admin writes; secure cookies in production; bounded in-memory IP limits for login and booking. Migration and administrator provisioning required. No public deployment until integration tests, proxy-aware distributed rate limits, session cleanup and security review are complete.

Phase 6 follow-up: purge expired sessions on successful login and revoke the previous browser session before issuing a new one. Add rate-limit unit test and end-to-end verification plan. Periodic cleanup, distributed rate limits, staff schedules and reporting still pending. Tests not executed.

Staff scheduling: weekly per-staff hours and explicit treatment eligibility, seeded fictional roles; schedule edits and booking creation lock the same staff row, edits blocked while future active bookings exist. Monthly reports use Botswana local appointment month and historical price. Public staff selector still lists all active staff; incompatible choices rejected by API. No leave exceptions or payment tracking yet. Tests added but not executed.

Phase 7: add GitHub Actions with PostgreSQL service, backend tests, live overlap smoke test and frontend build; add private Codespaces demo setup. No CI pass claimed until run results observed. Demo database credentials are local only.

Customer feedback: separate customer accounts and sessions, authenticated booking and account-scoped appointment history, category pages, product catalogue (in-studio availability only), sample BWP prices and placeholder social handles. Existing anonymous bookings remain unlinked. Public demo wording removed; portfolio documentation retains disclosure. Migration 003 required. Tests pending; existing smoke test must be adapted to authenticated booking.

Updated live smoke test for customer signup, anonymous booking rejection and authenticated concurrent booking. Execution pending.

Customer feedback: add per-item provisional external image references with category fallback, separate outlined profile/login and signup links, visible password guidance, opt-in private Codespaces test customer (never production). Image accuracy, availability and licensing not verified; signup failure requires actual error or logs. Test account not created until startup opt-in runs.

Mobile feedback: removed separate header signup link; registration remains accessible from login form. Catalogue image mismatch reported; image review pending.

Reported Origin not allowed on customer login/signup. Shared exact-origin validation now recognizes the current Codespace port 5173 hostname in non-production, with explicit production origin retained. Startup prints configured origin. Runtime verification pending.

Render deployment: serve built React assets and SPA routes from Express, bind production to all interfaces, derive exact origin from Render URL, permit existing external image host under CSP, and allow longer database wake-up. Neon schema initialized separately. Production testing pending.

Unified login: public account form accepts email or staff username; server verifies both account types and issues role-specific sessions. Admin dashboard loads existing session. Existing API authorization remains enforced. Legacy admin login retained for compatibility. Verification pending.

Simulated checkout: migration 004 records payment status without storing card data. Explicit demo approval required; booking and approval are atomic, server-priced and overlap-protected. Existing appointments remain unpaid. Customer history displays payment status. Smoke request updated. Tests not yet executed.

Catalogue UI refinement: preserve botanical palette, introduce consistent portrait crops, rounded cards, subtle shadows and reduced-motion support. User approved editorial African hair and luxury skincare references, requested more refined nail imagery (milky pink, French tips, spa pedicure). Actual photo replacement remains pending source and visual verification; no unverified new URLs added. No live deployment yet.

Customer dashboard: added upcoming/history/all filters, booking reference, Botswana time, demo payment labels and summary counts for the latest 100 records. Admin dashboard: added appointment status bar indicators, retaining existing management tabs. No real revenue implied. Photo replacement still pending verified assets. Tests pending.

Dashboard colour refinement: sage, lilac, blush and champagne KPI cards; soft botanical background gradients; colour-coded status labels with explicit text; appointment history accent borders and chart colours. Preserves Bloom identity and avoids relying on colour alone. Visual and runtime verification pending.

Customer self-service cancellation: authenticated, same-origin POST with account ownership and future active status checked atomically in SQL. Cancelled appointments release the reserved slot and remain in history; simulated approval remains a historical record, no real refund. UI requires confirmation and updates history. Policy chosen: cancellation allowed until appointment starts. Tests and deployment pending.

Cancellation policy revised: free at least 24 hours before start, P20 simulated fee within 24 hours with explicit acceptance. Server computes fee atomically; no real charge. Migration 005 stores fee, history displays it. Tests pending.

Customer profile: account owner can update display name via authenticated same-origin endpoint. Email remains read-only to avoid unverified identity changes. Navigation links to profile. Neon additive migrations 004 and 005 applied successfully before deployment. Runtime verification pending.

Homepage refresh: stronger editorial hero typography, champagne CTA, three pastel benefit panels, rounded service cards and alternating botanical/blush section backgrounds. Existing imagery retained pending verified replacement. No fabricated ratings or testimonials. Visual testing pending.

Corrected nail photographs based on user screenshots: Pexels 9775261 (SHVETS production, classic manicure), 939835 (Valeria Boltneva, pink manicure), 17056220 (Andrea Mosti, pedicure treatment). Source descriptions confirm subject; browser rendering not verified. CSP permits Pexels image CDN. Nail image failures no longer substitute misleading hand images for pedicure. Restored botanical section palette, compact mobile cards, subtle hero entrance respecting reduced motion. Sources: https://www.pexels.com/photo/9775261/ https://www.pexels.com/photo/939835/ https://www.pexels.com/photo/17056220/.

Restored original screenshot reference layout: standalone photographic banner, sage editorial split introduction, compact two-column mobile catalogue, botanical studio panel. Existing photo URLs retained until exact original image sources and reuse rights can be established; no claim of photo replacement. Visual verification pending.

Homepage photo refresh: replaced banner, portrait, facial, nails, hair and skincare category imagery with Pexels source IDs 6767784, 7275353, 5240815, 939835, 5589764, 1502209; hair products uses 6767785 as general cosmetic editorial imagery, not verified shampoo packaging. Source descriptions checked for new search results, visual browser verification pending. Studio image and individual catalogue photographs unchanged. Original layout and palette retained.

Selected concept 2 implementation: editorial serif typography, sage gradient split introduction with curved portrait, cream two-column service cards, deep green studio panel and responsive mobile layout. Existing routes and booking components preserved. Existing photos retained because only a low-resolution contact sheet of the selected mockup is available; exact imagery and visual verification remain outstanding.

Rebuilt homepage hero markup into a prominent editorial portrait and headline composition rather than retaining the old banner. Updated portrait and hair image URLs with alternative stock references; exact mockup assets remain unavailable in repository. Responsive service cards and image failure fallback added. Image subject and browser rendering still require verification.

Reworked selected concept hero with explicit responsive grid, curved portrait, sage/gold palette and compact image-led cards. Replaced portrait, hair and nail category images using Pexels 6953589, 14741511, 7960748; hair styling catalogue 3993463. Source descriptions checked; actual image rendering and exact braid technique not verified. Existing other images retained. Removed unrelated homepage product-image fallback. No backend changes.

African botanical homepage direction: product-led hero using existing botanical product photograph, warm sand and terracotta accents, geometric decorative trim, revised Gaborone-focused copy. Existing service routes and functionality retained. Product photo is illustrative stock, not verified African-made merchandise. Visual testing pending.

African botanical editorial refresh: dark forest product hero with champagne typography and CTA, new natural beauty portrait section, warm wood-toned studio panel. Replaced hero with Karabo M. Pexels 11750578 (skincare bottles on leaves), portrait David Eluwole 27394840 (smiling natural afro), studio Max Vakhtbovych 7750099 (salon interior), skincare Alesia Kozik 7795794 (amber bottle and linen). Pexels source descriptions and free-use labels checked; photos are illustrative alternatives, not exact prior reference images or actual Bloom merchandise/premises. CDN rendering and live visual checks pending. No backend changes.

Owner uploaded approved four generated photographs in root bloom-final-images.zip. Added dependency-free Node ZIP extraction before Vite build/dev, with allowlisted filenames, size and WebP checks. Homepage references local assets for hero, portrait, skincare and studio, avoiding external CDN substitutions. No backend changes. Generated images are illustrative. Deployment and browser verification pending.

Standardized homepage service and category catalogue image frames to 4:3 with absolute cover fitting, removing conflicting intrinsic heights and minimum heights. Equal-height cards and two-column mobile layout retained. Photos unchanged; crop centered by default. Browser verification pending.

Unified all five catalogue pages with forest/cream/gold headers, category descriptions, back navigation and botanical cards. Removed cross-treatment image fallback; unavailable photos show named neutral placeholder. Corrected deep cleansing facial mapping away from salon interior; hair oil uses approved botanical oils illustration. Other existing individual photo URLs retained pending visual verification and dedicated replacement assets. No backend changes.

Integrated owner-uploaded bloom-service-images.zip using existing validated extraction routine. Hair styling card and homepage hair category use black Fulani reference; hair inspiration gallery shows swirl cornrows and both Fulani variants accurately named, without mislabelling as knotless braids. Skincare editorial displayed separately from individual product listings. Other photos remain pending. Owner supplied images for use; third-party publication rights not independently verified. Deployment verification pending.

Integrated six owner-uploaded product photos from bloom-product-images.zip. Conditioner image mapped to existing conditioner; curly collection used for hair care editorial and homepage category. Four body care references displayed as inspiration, explicitly not listed for sale; no inventory or pricing changes. Preserved full packaging via contain fitting. Third-party image rights not independently verified. Deployment and visual verification pending.

Removed skincare editorial and legacy skincare cards from public skin-products view per owner request. Replaced inspiration gallery with four body care catalogue cards with descriptive copy and proposed demo prices P120/P135/P320/P140 per jar respectively. Prices are illustrative frontend values pending owner approval; database inventory unchanged, no purchase functionality added. Deployment verification pending.

Replaced hair catalogue gallery and old cards with three owner-supplied braid styles, using real service records and inherited hair staff eligibility. Proposed demo prices P300/P450/P400 and durations 120/180/180 minutes. Existing services retained in database for historical integrity and remain available in booking selector. Portrait fitting preserves hairstyle. Deployment and booking verification pending.

Replaced public nail catalogue with four owner-uploaded nail designs, matching local WebP photos, descriptions, proposed demo prices and durations. Added migration 007 for real bookable services and inherited nail staff eligibility. Old services retained for history and booking selector. Homepage nail photo updated. Image rights and live booking verification pending.

Retired three legacy nail services without deleting appointment history. Confirmed previous build extracted all four WebP assets. Removed legacy image mappings, added versioned eager nail images and HTML revalidation to reduce stale client display; root cause of reported missing images not yet proven. Live visual verification pending.

Hair care catalogue: removed oversized editorial banner and legacy product cards from public category view; reused uploaded lavender conditioner and curly collection WebP assets as two product cards with descriptions and illustrative prices P135 and P450 respectively. Collection price is a proposed demo value, not supplier-confirmed. Database product records retained; no change to other categories.

## Facial and hair care photography
Extract seven uploaded JPEGs during build, validate JPEG signatures, replace facial imagery and add four hair care collections with illustrative prices. Retain existing hair care cards. Update homepage category photos. Deployment and visual review pending.

Build fix: accept validated WebP, JPEG or PNG signatures for uploaded JPG-named entries, because the first upload was rejected by the JPEG-only check. Retain size limits. Redeploy to verify.

Remove the first two hair care catalogue cards at user request; retain only the four newly uploaded collections. No database changes.
