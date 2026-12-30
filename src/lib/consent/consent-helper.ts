// Eine Entscheidung pro Browser und Fassung. Keine Nutzer- oder Sitzungs-ID.
const KEY = "smairys.statistics.v2";
const DAY = 86_400_000;
const today = () => Math.floor(Date.now() / DAY);
export type Choice = "granted" | "denied";
export type Decision = Choice | "pending" | "unavailable";
let blocked = false;
let channel: BroadcastChannel | undefined;

export function decision(scope: string): Decision {
  if (blocked) return "unavailable";
  try {
    if (localStorage.getItem("smairys.statistics.v1") !== null) localStorage.removeItem("smairys.statistics.v1");
    const raw = localStorage.getItem(KEY);
    if (!raw) return "pending";
    const saved = JSON.parse(raw);
    if (Number.isSafeInteger(saved?.day) && today() - saved.day >= 180) {
      localStorage.removeItem(KEY);
      return "pending";
    }
    if (!Number.isSafeInteger(saved?.day) || saved.day > today()) {
      return "pending";
    }
    if (saved.choice === "denied") return "denied";
    return saved.choice === "granted" && saved.scope === scope && scope
      ? "granted" : "pending";
  } catch {
    return "unavailable";
  }
}

export function choose(scope: string, choice: Choice) {
  // Eine Bestätigung verlängert die bestehende Wahl nicht. Änderungen ersetzen
  // den Wert in einem Schritt, damit andere Tabs keinen leeren Zwischenstand sehen.
  if (decision(scope) === choice) return true;
  blocked = true;
  try {
    localStorage.setItem(KEY, JSON.stringify({ choice, day: today(), scope }));
    blocked = false;
    if (decision(scope) === choice) return true;
  } catch { /* siehe unten */ }
  blocked = true;
  try { localStorage.removeItem(KEY); } catch { /* Browser blockiert den Speicher. */ }
  try { channel?.postMessage("stop"); } catch { /* Kein Zugriff auf andere Tabs. */ }
  return false;
}

export function observeChoice(sync: (event?: Event) => void) {
  try {
    channel = new BroadcastChannel(KEY);
    channel.onmessage = ({ data }) => {
      if (data === "stop") {
        blocked = true;
        sync();
      }
    };
  } catch { /* Der reguläre Abgleich erfolgt über das storage-Ereignis. */ }
  function storage(event: StorageEvent) {
    if (event.key === KEY || event.key === null) sync();
  }
  window.addEventListener("storage", storage);
  window.addEventListener("focus", sync);
  window.addEventListener("pageshow", sync);
  document.addEventListener("visibilitychange", sync);
  return () => {
    channel?.close();
    channel = undefined;
    window.removeEventListener("storage", storage);
    window.removeEventListener("focus", sync);
    window.removeEventListener("pageshow", sync);
    document.removeEventListener("visibilitychange", sync);
  };
}
