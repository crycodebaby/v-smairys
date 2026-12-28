"use client";

import React from "react";
import type { CtaIdentifier, CtaLocation } from "@/lib/analytics";

type CommonProps = {
  cta: CtaIdentifier;
  location: CtaLocation;
  /**
   * Wenn gesetzt, wird statt eines generischen `cta_click` genau das passende
   * Business-Event gefeuert. Keine Doppelzählung.
   */
  intent?: "phone" | "email" | "calendar";
};

export type TrackedLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> &
  CommonProps;

// Navigation bleibt nativ. Weder Linkziel noch Beschriftung gehen an die Statistik.
export function TrackedLink({ cta, location, intent, ...props }: TrackedLinkProps) {
  const action = intent === "calendar" ? "calendar_click" : "cta_click";
  return <a {...props} data-smairys-event={cta && location ? action : undefined} />;
}
