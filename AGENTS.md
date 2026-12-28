# AGENTS.md – Smairys Netz-Manufaktur

Diese Datei ist der Kurz-Briefing-Block für jeden KI-Agenten oder neuen
Entwickler, der am Projekt arbeitet. **Bitte vor dem ersten Edit komplett lesen.**

## Projekt im Klartext

- **Stack:** Next.js 15 (App Router), React 19, TypeScript strict, Tailwind 3, Plausible Analytics.
- **Zweck:** öffentliche Marketing-Website + interne Tracking-/Kampagnen-Verwaltung für genau einen Nutzer (Robin).
- **Kein SaaS.** Kein Kundenportal. Kein Multi-Tenant.
- **Kein Supabase Auth, kein Clerk, kein NextAuth** – Authentifizierung ist absichtlich minimal.

## Architektur-Eckpfeiler

- `src/app/` – App Router. Öffentliche Seiten + `/intern/*` (geschützt) + `/kundenlogin`.
- `src/middleware.ts` – schützt `/intern/*` durch PIN-Session-Cookie.
- `src/lib/auth/` – PIN-Session (HMAC-signiertes Cookie, Web-Crypto, Edge-kompatibel) + Rate-Limit.
- `src/lib/marketing-campaigns.ts` – Kampagnen-Typen, URL-Builder, Validierung; statischer Notfall-Fallback.
- `src/lib/marketing-campaigns-db.ts` – Supabase CRUD (Service Role, server-only).
- `src/lib/campaign-builder-presets-db.ts` – Builder-Preset CRUD (Service Role, server-only); Chips für Medium/Region/Thema/Version kommen aus `campaign_builder_presets`.
- `src/lib/qr/` – QR-Branding: `qr-styles.ts` (scan-sichere Presets clean-print/smairys-brand/premium-poster) + `render-qr-svg.ts` (eigener SVG-Renderer auf `qrcode`-Matrix, keine neue Dependency). PNG bleibt Standard.
- `src/lib/supabase/server.ts` – serverseitiger Supabase-Client (niemals im Browser).
- `src/lib/analytics.ts` – Typen für Kontakt- und Navigationskomponenten.
- `src/lib/analytics-config.ts` – interne Pfade ohne Marketing-Footer.
- Keine First-/Last-Touch-Speicherung. QR-Kurzlinks und Kampagnenparameter bleiben unabhängig davon erhalten.
- `src/components/ui/glass/` – wiederverwendbare Liquid-Glass-Primitive (`GlassPanel`, `GlassButton`, `GlassCard`, `StatusChip`, `Toolbar`, `ToolbarBrand`, `PinDots`, `PinKeypad`).
- `src/components/ui/CopyButton.tsx` – Clipboard-Helper für Dashboard & intern.
- `src/components/intern/` – nur fürs interne Dashboard genutzte Komponenten (`SystemStatusDialog`, `BrandMark`, `DashButton`, `CopyField`, `ActionConfirmDialog`). `DashButton` = zentrales Dashboard-Button-System (Liquid Amber Glass, Klassen in `globals.css` unter `.dash-btn`), getrennt von `GlassButton` (öffentliche Website). `CopyField` = klickbares Copy-on-Click-Feld (ersetzt Copy-Buttons neben Shortlink/Ziel-URL/UTM). `ActionConfirmDialog` ersetzt Browser-Confirm für gefährliche Aktionen.
- `src/components/ui/glass/` zusätzlich: `GlassSheet` (Dialog/Sheet), `GlassSegmented`, `GlassListbox`, `ChipGroup` – ersetzen native Selects im Dashboard.
- `src/components/layout/ConditionalFooter.tsx` – versteckt den Marketing-Footer auf `/intern/*` und `/kundenlogin`, wiederverwendet `analytics-config`-Liste.
- `src/app/intern/marketing/_components/` – Master-Detail-Shell (`MarketingDashboard`, `CampaignList`, `CampaignDetail`, `CampaignBuilder`, `BuilderPresetField`, `QrSheet`). Presets aus Supabase, nicht hard-coded. `BuilderPresetField` = Creatable Preset Chips mit Add/Enter/X und Soft-Delete (`is_active=false`). Mobile-first: Sidebar als Bottom-Sheet (`<md`) bzw. sticky Sidebar (`md+`). Private Folder → nie als Route.

## Interner Zugang

- Öffentlicher Einstieg: Kundenlogin-Pille im `Header` (`src/components/layout/Header.tsx`), `prefetch={false}`, kein Tracking, Lock-Icon + Chroma-Hover. Auf Mobile zeigt sie nur „Login", auf `sm+` den vollen Text „Kundenlogin".
- Auth-Mechanik: PIN-Eingabe → Server Action `loginWithPin` → HMAC-Cookie `smairys_intern_session` (httpOnly, secure in prod, sameSite=lax, 7 Tage).
- Geschützt: alles unter `/intern/*` (via Middleware).
- Dashboard (Marketing): `/intern/marketing` – Kampagnen in Supabase; Plausible für Zahlen/Conversions (kein Dashboard-Analytics).
- Supabase Env (siehe `.env.example`): `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (Service Role nur serverseitig).
- QR-Kurzlinks: `/go/[slug]` (Supabase-first, nur `active`).
- Kampagnen-Löschen ist Soft-Delete (`marketing_campaigns.deleted_at`), nur für archivierte Kampagnen. Keine Hard Deletes im Dashboard.
- ENV-Variablen für den Login (siehe `.env.example`):
  - `ADMIN_DASHBOARD_PIN` – 4-stellige Ziffernfolge (PFLICHT).
  - `ADMIN_DASHBOARD_SECRET` – optional, ≥ 16 Zeichen. Wenn leer, wird das HMAC-Secret deterministisch aus dem PIN abgeleitet.
- Logout: Server Action `logoutIntern` (Button im Dashboard rechts oben).
- **Niemals PIN/SECRET loggen, niemals an Client streamen.**

## Tracking-Regeln

- [Consent-Vertrag und Testanleitung](docs/analytics/consent.md) beachten. Nur nach aktiver Einwilligung, exakt auf https://smairys.de und im Produktionsbuild. S1 und Plausible getrennt freigeben. Testtransport ausschließlich im isolierten Loopback-Modus.
- Keine automatische Skripteinbindung, kein GTM, keine Attribution oder freie Eigenschaften. Nur explizite Pfade und Klickarten in src/tracking/browser.ts. Vor jedem POST die aktuelle Zustimmung prüfen. Keine vertraulichen URLs, Kontaktdaten oder Formularinhalte übermitteln.
- Änderungen an diesen Grenzen mit tests/consent.mjs auf drei Browsern prüfen. Bei unklarer Einwilligung oder defektem Speicher keine optionale Erfassung.
- Kontakt per Telefon, E-Mail und Kalender. Kein Versand, auf Vercel bleibt POST /api/contact bei 503. Der synthetische Formularpfad ist nur für lokale Tests vorgesehen.

## Build-Notizen

- `npm run build` ist Pflichtchecks vor jedem Push. TypeScript-Errors blockieren den Build, ESLint nicht (bewusst entkoppelt in `next.config.ts`; `npm run lint` separat fahren).
- **Lokaler Dev-Cache:** `.next` nicht löschen und **kein** `npm run build` ausführen, während `npm run dev` auf demselben Checkout läuft — führt zu fehlenden Chunks / `routes-manifest.json` ENOENT. Recovery: Dev stoppen → `npm run clean:next` → `npm run dev`. Details: `docs/07-local-development-stability.md`.
- Bei Cache-Verdacht vor Push: `npm run build:clean` statt wiederholtem `build`.
- Keine neuen Dependencies ohne Grund. Aktuell zugekauft: `qrcode` (server-side QR-SVG).

## Docs

- `docs/README.md` – Doku-Index / Einstieg.
- `docs/01-marketing-dashboard.md` – Marketing-Dashboard & QR-Workflow.
- `docs/02-positioning-conversion.md` – Positionierung, Pakete, Conversion-Strategie.
- `docs/03-seo-content-architecture.md` – SEO-Fokus (Website-Erstellung) & Seitenarchitektur.
- `docs/04-ui-design-system.md` – Glass-Komponenten & Conventions.
- `docs/05-frontend-implementation-plan.md` – Priorisierter Umsetzungsplan (Phasen).
- `docs/06-qa-checklist.md` – QA-Checkliste vor Deploy/Druck.
- `docs/07-local-development-stability.md` – `.next`-Cache, Dev-Recovery, Agent-Build-Regeln.
- `docs/audits/seo-conversion-audit.md` – Technisches Inventar / Audit (Bestand).

## Don'ts

- Keine PII in localStorage/sessionStorage.
- Keine Auth-Erweiterung Richtung User-System ohne explizite Anfrage.
- Keine Tracking-Events auf `/intern/*` oder `/kundenlogin`.
- Keine Secrets in Code/Client/Logs.
- Kein „kleines bisschen `any`". Wenn nötig: `unknown` + Narrowing.
