export type Pilot = {
  environment: "live" | "test";
  endpoint: string;
  site: string;
};
const liveSite = "aedc8101-8727-4b98-9329-4eb529330834";
export const paths = [
  "/",
  "/kontakt",
  "/ueber-uns",
  "/projekte",
  "/projekte/alexander-ergart",
  "/leistungen",
  "/leistungen/webseiten",
  "/leistungen/seo",
  "/leistungen/google-ads",
  "/impressum",
  "/datenschutz",
];

export function permittedOrigin(
  environment: Pilot["environment"],
  origin: string,
) {
  return environment === "live"
    ? origin === "https://smairys.de"
    : /^http:\/\/127\.0\.0\.1:\d+$/.test(origin);
}

export function pilotConfig(
  env: NodeJS.ProcessEnv = process.env,
): Pilot | null {
  const {
    SMAIRYS_SITE: site,
    SMAIRYS_ENDPOINT: endpoint,
    SMAIRYS_ENVIRONMENT: environment,
  } = env;
  if (
    !site ||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(site) ||
    !endpoint
  )
    return null;
  if (
    environment === "live" &&
    site === liveSite &&
    env.VERCEL_ENV === "production" &&
    env.SMAIRYS_RELEASE === "approved" &&
    endpoint === "https://track.smairys.de/api/track"
  )
    return { site, endpoint, environment };
  if (
    environment === "test" &&
    !env.VERCEL &&
    !env.VERCEL_ENV &&
    /^http:\/\/127\.0\.0\.1:\d+\/api\/track$/.test(endpoint)
  )
    return { site, endpoint, environment };
  return null;
}
export type Statistics = {
  environment: Pilot["environment"];
  pilot: Pilot | null;
  plausible: string | null;
  scope: string;
};

// Getrennte Freigaben. Der lokale Test darf ausschließlich Loopback ansprechen.
export function statisticsConfig(env: NodeJS.ProcessEnv = process.env): Statistics | null {
  const pilot = pilotConfig(env);
  const local = pilot?.environment === "test";
  const plausible = local && env.SMAIRYS_PLAUSIBLE_RELEASE === "test"
    ? new URL("/api/event", pilot.endpoint).href
    : env.VERCEL_ENV === "production" && env.SMAIRYS_SITE === liveSite &&
      env.SMAIRYS_PLAUSIBLE_RELEASE === "approved" &&
      env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN === "smairys.de"
      ? "https://plausible.io/api/event" : null;
  if (!pilot && !plausible) return null;
  const environment = local ? "test" : "live";
  return {
    environment, pilot, plausible,
    scope: [environment, pilot && "umami", plausible && "plausible"].filter(Boolean).join("-"),
  };
}
