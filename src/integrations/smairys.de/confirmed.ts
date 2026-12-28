import { after } from "next/server";
import { recordSubmission } from "../../tracking/server";
import { pilotConfig } from "./config";

// Only a receipt from the isolated local sink. No production transport is connected.
export function confirmedTestReceipt(eventId: string) {
  try {
    const config = pilotConfig();
    const key = process.env.SMAIRYS_SERVER_KEY;
    if (config?.environment !== "test" || !key || process.env.VERCEL) return;
    after(async () => {
      if (
        !(await recordSubmission({ ...config, key, path: "/kontakt", eventId }))
      )
        console.warn("[contact] Teststatistik unbestätigt");
    });
  } catch {
    // The test receiver and analytics are independent.
  }
}
