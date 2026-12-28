import { test as base, expect } from "@playwright/test";

const test = base.extend({
  page: async ({ page, baseURL }, runTest) => {
    if (!baseURL) throw new Error("Missing website base URL");
    const origin = new URL(baseURL).origin;
    let errors = 0;
    let hdrRequests = 0;
    page.on("pageerror", () => { errors++; });
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.endsWith(".hdr")) hdrRequests++;
      return url.origin === origin ? route.continue() : route.abort();
    });
    await runTest(page);
    expect(errors, "unhandled page errors").toBe(0);
    expect(hdrRequests, "unexpected HDR dependency").toBe(0);
  },
});

const PUBLIC_ROUTES = [
  "/",
  "/leistungen",
  "/leistungen/webseiten",
  "/leistungen/seo",
  "/leistungen/google-ads",
  "/projekte",
  "/ueber-uns",
  "/kontakt",
  "/impressum",
  "/datenschutz",
  "/kundenlogin",
] as const;

const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 360, height: 740 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
] as const;

for (const route of PUBLIC_ROUTES) {
  for (const viewport of VIEWPORTS) {
    test(`no horizontal overflow on ${route} at ${viewport.width}x${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      const noWebGL = route === "/leistungen" && viewport.width === 320;
      if (noWebGL) {
        await page.addInitScript(() => {
          const proto = HTMLCanvasElement.prototype;
          proto.getContext = new Proxy(proto.getContext, {
            apply(target, canvas, args) {
              return args[0] === "webgl2" ? null : Reflect.apply(target, canvas, args);
            },
          });
        });
      }
      await page.goto(route, { waitUntil: "networkidle" });

      const overflow = await page.evaluate(() => {
        return (
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
        );
      });

      expect(overflow, `horizontal overflow ${overflow}px`).toBeLessThanOrEqual(
        1,
      );
      if (route === "/leistungen") {
        await expect(page.locator("section[id^=service-] h2")).toHaveCount(4);
        if (noWebGL) {
          await expect(page.locator("#service-web .order-1 svg")).toBeVisible();
          await expect(page.locator("#service-web canvas")).toHaveCount(0);
        }
        await page.locator('footer a[href="/kontakt"]').click();
        await expect(page).toHaveURL("/kontakt");
        for (const protocol of ["mailto:", "tel:"]) {
          await expect(page.locator(`#kontakt a[href^="${protocol}"]`).first()).toBeVisible();
        }
      }
    });
  }
}

test("homepage hero fits viewport height on standard mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });

  const heroOverflow = await page.evaluate(() => {
    const hero = document.querySelector("section.section-hero");
    if (!hero) return 0;
    return Math.max(0, hero.getBoundingClientRect().bottom - window.innerHeight);
  });

  expect(heroOverflow).toBeLessThanOrEqual(4);
});
