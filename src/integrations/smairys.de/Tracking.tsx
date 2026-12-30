"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { choose, decision, observeChoice, type Choice, type Decision } from "@/lib/consent/consent-helper";
import { allowedHost, installTracking, stopTracking } from "@/tracking/browser";
import { paths, type Statistics } from "./config";

const option = "min-h-12 rounded-full border border-white/35 bg-white/[0.06] px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:border-brand-soft hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-soft";

export default function Tracking({ config }: { config: Statistics | null }) {
  const pathname = usePathname();
  const [status, setStatus] = useState<Decision | "off" | null>(null);
  const [visible, setVisible] = useState(false);
  const [settings, setSettings] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const granted = useRef<boolean | null>(null);
  const viewHandled = useRef(false);
  const [restores, setRestores] = useState(0);

  useEffect(() => {
    viewHandled.current = false;
  }, [pathname]);

  useEffect(() => {
    function sync(event?: Event) {
      setVisible(!document.hidden);
      const current = config && allowedHost(config) ? decision(config.scope) : "off";
      if (current !== "granted") {
        stopTracking();
      } else if (event?.isTrusted && event instanceof PageTransitionEvent && event.persisted) {
        viewHandled.current = false;
        setRestores(n => n + 1);
      } else if (granted.current === false) {
        // Fremde Zustimmung aktiviert Klicks, zählt aber keine offene Seite nach.
        viewHandled.current = true;
      }
      granted.current = current === "granted";
      setStatus(current);
    }
    function open() {
      sync();
      opener.current = document.activeElement as HTMLElement;
      setSettings(true);
    }
    sync();
    const unsubscribe = observeChoice(sync);
    window.addEventListener("smairys:privacy", open);
    return () => {
      unsubscribe();
      window.removeEventListener("smairys:privacy", open);
      stopTracking();
    };
  }, [config]);

  useEffect(() => {
    if (settings) panel.current?.focus({ preventScroll: true });
  }, [settings]);

  useEffect(() => {
    if (!visible || !config || status !== "granted" || pathname !== location.pathname ||
        !paths.includes(pathname) || decision(config.scope) !== "granted") return;
    const cleanup = installTracking(config, pathname, !viewHandled.current);
    viewHandled.current = true;
    return cleanup;
  }, [config, pathname, status, visible, restores]);

  function close() {
    setSettings(false);
    setDismissed(true);
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
  }

  function select(choice: Choice) {
    if (!config || !allowedHost(config)) return;
    if (choice === "denied") stopTracking();
    if (!choose(config.scope, choice)) {
      stopTracking();
      granted.current = false;
      setStatus("unavailable");
      setSettings(true);
      return;
    }
    granted.current = choice === "granted";
    setStatus(choice);
    close();
  }

  const showBanner = !dismissed && status === "pending" && paths.includes(pathname) &&
    pathname !== "/datenschutz";
  if (!settings && !showBanner) return null;
  const services = [config?.pilot && "Umami", config?.plausible && "Plausible"].filter(Boolean).join(" und ");

  return (
    <section ref={panel} tabIndex={-1} aria-labelledby="statistics-title" aria-live="polite"
      onKeyDown={(e) => { if (e.key === "Escape") close(); }}
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[100] mx-auto max-h-[85dvh] max-w-xl overflow-auto rounded-3xl border border-white/20 bg-neutral-950 p-5 text-foreground shadow-2xl shadow-black/70 outline-none sm:bottom-6 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="statistics-title" className="flex items-center gap-3 text-lg font-semibold tracking-tight">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-6 w-6 shrink-0 text-brand-soft">
            <path d="M4 20v-6m8 6V4m8 16V9" />
          </svg>
          {settings ? "Datenschutzeinstellungen" : "Statistik erlauben?"}
        </h2>
        <button type="button" aria-label="Schließen, Auswahl beibehalten" onClick={close}
          className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-neutral-300 hover:bg-white/10 focus-visible:outline-brand-soft">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>
      {status === "off" || !config ? (
        <p className="mt-2 text-sm text-neutral-300">Auf dieser Website ist die optionale Statistik deaktiviert.</p>
      ) : (
        <>
          {settings && <p className="mt-2 text-sm font-medium">{status === "granted"
            ? "Statistik ist erlaubt. Mit „Ablehnen“ widerrufen Sie Ihre Einwilligung."
            : "Statistik ist ausgeschaltet."}</p>}
          {status === "unavailable" && <p role="alert" className="mt-2 text-sm text-brand-soft">
            Ihre Wahl konnte nicht gespeichert werden. Die Messung bleibt in diesem Tab aus. Löschen Sie bitte die Websitedaten, damit keine frühere Zustimmung erhalten bleibt.
          </p>}
          <p className="mt-2 text-sm leading-relaxed text-neutral-300">
            Mit Ihrer Zustimmung erfassen {services} Seitenaufrufe und Klicks.
            So verstehen wir die Nutzung und verbessern unser regionales Werbe- und Dienstleistungsangebot.
            Dabei werden IP-Adresse und Browserdaten verarbeitet. Für interne Berichte speichern wir zusammengefasste Nutzungszahlen bis zu zwölf Kalendermonate nach Ende des Berichtszeitraums.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-neutral-300">
            Ihre Wahl gilt bis zu 180 Tage in diesem Browser. Widerruf jederzeit unter „Datenschutzeinstellungen“.{" "}
            <a className="underline underline-offset-4 hover:text-brand-soft" href="/datenschutz#statistik" onClick={close}>Datenschutz</a>
          </p>
          <div className="mt-5 grid gap-2 min-[380px]:grid-cols-2">
            <button type="button" className={option} onClick={() => select("denied")}>Ablehnen</button>
            <button type="button" className={option} onClick={() => select("granted")}>Statistik erlauben</button>
          </div>
        </>
      )}
    </section>
  );
}
