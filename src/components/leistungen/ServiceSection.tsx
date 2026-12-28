// src/components/leistungen/ServiceSection.tsx
"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Check, Orbit, Layers, Radar, Box } from "lucide-react";
import { Component } from "react";

const ServiceFigure3D = dynamic(
  () => import("@/components/leistungen/ServiceFigure3D"),
  {
    ssr: false,
    loading: () => (
      <div
        className="relative isolate overflow-hidden rounded-xl h-[240px] animate-pulse bg-muted/20 sm:h-[280px] md:h-[320px] lg:h-[360px]"
        aria-hidden
      />
    ),
  }
);

type Variant = "web" | "jpp" | "seo" | "hosting";

// Ein fehlender Grafiktreiber oder ein fehlerhafter 3D-Chunk betrifft nur die Illustration.
class ServiceIllustration extends Component<{ variant: Variant }> {
  state = { render3D: false };

  componentDidMount() {
    if (supportsWebGL()) this.setState({ render3D: true });
  }

  static getDerivedStateFromError() {
    return { render3D: false };
  }

  render() {
    const { variant } = this.props;
    if (this.state.render3D) return <ServiceFigure3D variant={variant} />;
    const Icon = { web: Orbit, jpp: Layers, seo: Radar, hosting: Box }[variant];
    return (
      <div
        aria-hidden
        className="grid h-[240px] place-items-center text-[#d47115]/70 sm:h-[280px] md:h-[320px] lg:h-[360px]"
      >
        <Icon size={132} strokeWidth={0.65} />
      </div>
    );
  }
}

// Fiber initialisiert WebGL asynchron. Ein Fehler dabei erreicht keine React-Fehlergrenze.
let webGLAvailable: boolean | undefined;
function supportsWebGL() {
  if (webGLAvailable !== undefined) return webGLAvailable;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    webGLAvailable = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webGLAvailable = false;
  }
  return webGLAvailable;
}

type Props = {
  id: string;
  eyebrow: string;
  title: string;
  bullets?: string[];
  body?: string[];
  note?: string;
  cta?: { label: string; href: string };
  variant: Variant;
};

export default function ServiceSection({
  id,
  eyebrow,
  title,
  bullets = [],
  body = [],
  note,
  cta,
  variant,
}: Props) {
  return (
    <section
      id={id}
      className="relative py-12 sm:py-16"
      style={{ scrollMarginTop: "var(--leistungen-scroll-offset, 8.5rem)" }}
    >
      <div className="w-full min-w-0">
        <div className="grid grid-cols-1 gap-6 rounded-2xl border border-border/60 bg-card/80 p-5 shadow-sm sm:p-8 md:grid-cols-2 md:gap-8">
          {/* 3D oben auf Mobile, rechts auf Desktop */}
          <div className="order-1 md:order-2">
            <ServiceIllustration variant={variant} />
          </div>

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="order-2 md:order-1"
          >
            <div className="flex flex-col gap-3">
              <span className="inline-flex w-fit items-center rounded-full border border-border/60 bg-background/60 px-3 py-1 text-[11px] font-medium text-foreground/70">
                {eyebrow}
              </span>
              <h2 className="text-2xl font-bold tracking-tight font-heading sm:text-3xl">
                {title}
              </h2>

              {bullets.length > 0 && (
                <ul className="grid grid-cols-1 gap-2 mt-3 text-sm text-foreground/85 sm:grid-cols-2">
                  {bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-primary" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}

              {body.length > 0 && (
                <div className="mt-4 space-y-3 text-base leading-7 text-foreground/80">
                  {body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              )}

              {note && (
                <p className="mt-3 text-sm text-foreground/60">{note}</p>
              )}

              {cta && (
                <div className="mt-6">
                  <a
                    href={cta.href}
                    className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold transition rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    {cta.label}
                  </a>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
