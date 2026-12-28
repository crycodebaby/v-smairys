/**
 * Wo befindet sich ein CTA in der Seite?
 * Bewusst eng gehalten – pro Section/Bereich ein Slot.
 */
export type CtaLocation =
  | "hero"
  | "header"
  | "footer"
  | "services"
  | "process"
  | "trust"
  | "filter"
  | "final-cta"
  | "kontakt"
  | "homepage"
  | "booking"
  | "reporting"
  | "leistungen";

/**
 * Welcher CTA wurde geklickt?
 * Konsistente Slugs erleichtern Plausible-Auswertung.
 */
export type CtaIdentifier =
  | "hero-primary"
  | "hero-secondary"
  | "header-contact"
  | "footer-mail"
  | "footer-phone"
  | "kontakt-mail"
  | "kontakt-phone"
  | "booking-google-calendar"
  | "services-web"
  | "services-seo"
  | "services-ads"
  | "final-cta-primary"
  | (string & {}); // erlaubt projektspezifische Erweiterung ohne Type-Cast
