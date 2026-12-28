'use client';

import React, { forwardRef } from 'react';
import Link from 'next/link';

export interface TrackedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  cta_id: string;
  cta_label: string;
  cta_position: string;
  page_type: string;
  service_name?: string;
  /**
   * Wenn gesetzt, rendert die Komponente einen navigierbaren Link statt eines
   * reinen `<button>`, behält aber das identische `cta_click`-Tracking:
   *  - interne Routen (z. B. `/leistungen`, `/#kontakt`) → Next `<Link>`
   *  - Hash-Anker / `mailto:` / `tel:` → natives `<a>`
   *  - externe URLs (oder `external`) → `<a target="_blank" rel="noopener noreferrer">`
   */
  href?: string;
  /** Externes Ziel: öffnet einen neuen Tab inkl. rel-Safety. */
  external?: boolean;
}

export const TrackedButton = forwardRef<HTMLButtonElement, TrackedButtonProps>(({
  cta_id,
  href,
  external,
  onClick,
  children,
  ...rest
}, ref) => {
  // Alte Beschriftungen sind weder DOM-Attribute noch Statistikdaten.
  const props: Partial<TrackedButtonProps> = { ...rest };
  delete props.cta_label;
  delete props.cta_position;
  delete props.page_type;
  delete props.service_name;
  const action = cta_id ? 'cta_click' : undefined;
  // ── Link-Variante: navigiert UND trackt ────────────────────────────────────
  if (href) {
    const handleLinkClick: React.MouseEventHandler<HTMLAnchorElement> = (e) => {
      onClick?.(e as unknown as React.MouseEvent<HTMLButtonElement>);
    };

    // Nur element-neutrale, auf <a> gültige Attribute weiterreichen.
    const { className, id, style, title, tabIndex } = props;
    const shared = { 'data-smairys-event': action, className, id, style, title, tabIndex };

    const isExternal =
      external || href.startsWith('http://') || href.startsWith('https://');

    if (isExternal) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleLinkClick}
          {...shared}
        >
          {children}
        </a>
      );
    }

    // Hash-Anker oder Spezial-Schema → kein Client-Routing nötig.
    if (
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:')
    ) {
      return (
        <a href={href} onClick={handleLinkClick} {...shared}>
          {children}
        </a>
      );
    }

    // Interne Route → Next <Link> für Client-seitige Navigation.
    return (
      <Link href={href} onClick={handleLinkClick} {...shared}>
        {children}
      </Link>
    );
  }

  // ── Button-Variante: unverändertes Verhalten ────────────────────────────────
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
  };

  return (
    <button data-smairys-event={action} ref={ref} onClick={handleClick} {...props}>
      {children}
    </button>
  );
});

TrackedButton.displayName = 'TrackedButton';
