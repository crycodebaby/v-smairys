import { decision } from "@/lib/consent/consent-helper";
import { paths, permittedOrigin, type Statistics } from "@/integrations/smairys.de/config";

type EventName = "phone_click" | "email_click" | "calendar_click" | "cta_click";
const controllers = new Set<AbortController>();

export function stopTracking() {
  for (const controller of controllers) controller.abort();
  controllers.clear();
}

export function allowedHost(config: Statistics) {
  return permittedOrigin(config.environment, location.origin) &&
    (config.environment === "test" || process.env.SMAIRYS_MARKETING_BUILD === "true");
}

export function installTracking(config: Statistics, path: string, pageview: boolean) {
  const { pilot, plausible, scope, environment } = config;
  if (!paths.includes(path) || !allowedHost(config)) return;
  if (environment === "live" && (navigator.webdriver ||
      /bot\b|crawler|spider|headless|lighthouse/i.test(navigator.userAgent))) return;

  async function post(url: string, payload: object) {
    // Noch einmal unmittelbar vor JEDEM Versand prüfen, auch bei inaktiven Tabs.
    if (!allowedHost(config) || path !== location.pathname || decision(scope) !== "granted") return;
    const controller = new AbortController();
    controllers.add(controller);
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      await fetch(url, {
        method: "POST",
        body: JSON.stringify(payload),
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
        cache: "no-store",
        signal: controller.signal,
      });
    } catch { /* Keine Warteschlange, Wiederholung oder Blockade der Navigation. */ }
    finally {
      clearTimeout(timer);
      controllers.delete(controller);
    }
  }

  function send(event?: EventName) {
    if (pilot) void post(pilot.endpoint, {
      site: pilot.site, path, event: event === "calendar_click" ? "cta_click" : event,
    });
    if (plausible) {
      const domain = environment === "live" ? "smairys.de" : "fixture.invalid";
      void post(plausible, { domain, url: "https://" + domain + path, name: event ?? "pageview" });
    }
  }

  function click(e: MouseEvent) {
    if (!(e.target instanceof Element)) return;
    const link = e.target.closest("a,[data-smairys-event]");
    if (!link) return;
    const href = link.getAttribute("href") ?? "";
    const action = link.getAttribute("data-smairys-event");
    if (/^tel:/i.test(href)) send("phone_click");
    else if (/^mailto:/i.test(href)) send("email_click");
    else if (action === "calendar_click" || action === "cta_click") send(action);
  }

  if (pageview) send();
  document.addEventListener("click", click, true);
  return () => document.removeEventListener("click", click, true);
}
