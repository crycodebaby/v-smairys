// Server only. Standard Webhooks v2a. Each site is a separate endpoint.
import { createHash, createPrivateKey, sign } from "node:crypto";

export function signedHeaders(
  site: string,
  eventId: string,
  body: string,
  key: string,
  timestamp = Math.floor(Date.now() / 1000),
) {
  const privateKey = createPrivateKey({
    key: Buffer.from(key, "base64"),
    format: "der",
    type: "pkcs8",
  });
  if (privateKey.asymmetricKeyType !== "ed25519")
    throw Error("Expected Ed25519");
  const digest = createHash("sha256")
    .update([site, eventId, timestamp, body].join("."))
    .digest();
  return {
    "webhook-id": eventId,
    "webhook-timestamp": String(timestamp),
    "webhook-signature":
      "v2a," + sign(null, digest, privateKey).toString("base64"),
    "content-type": "text/plain;charset=UTF-8",
  };
}

export async function recordSubmission(config: {
  endpoint: string;
  site: string;
  key: string;
  eventId: string;
  environment: "test" | "live";
  path: string;
}) {
  try {
    const { endpoint, site, key, path, eventId, environment } = config;
    const url = new URL(endpoint);
    if (
      !site ||
      !eventId ||
      url.pathname !== "/api/track" ||
      url.search ||
      url.hash ||
      (environment === "test"
        ? !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(url.origin)
        : environment !== "live" || url.protocol !== "https:")
    )
      return false;
    const body = JSON.stringify({
      site,
      path,
      eventId,
      environment,
      event: "form_submitted",
    });
    const res = await fetch(endpoint, {
      method: "POST",
      headers: signedHeaders(site, eventId, body, key),
      body,
      redirect: "error",
      signal: AbortSignal.timeout(2500),
    });
    return res.status === 204;
  } catch {
    return false;
  }
}
