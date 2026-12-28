"use client";

export function PrivacySettings() {
  return (
    <button type="button" className="min-h-11 underline underline-offset-4 hover:text-brand-soft focus-visible:outline-brand-soft"
      onClick={() => window.dispatchEvent(new Event("smairys:privacy"))}>
      Datenschutzeinstellungen
    </button>
  );
}
