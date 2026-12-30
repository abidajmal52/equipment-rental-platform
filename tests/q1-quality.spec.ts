import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const testImage = {
  name: "equipment-condition.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j8ioAAAAASUVORK5CYII=",
    "base64",
  ),
};

const screens = [
  "/",
  "/explore",
  "/bookings",
  "/bookings/BK-24019",
  "/bookings/BK-24019/agreement",
  "/bookings/BK-24019/handover",
  "/bookings/BK-24019/return",
  "/bookings/BK-24019/pay",
  "/bookings/BK-24019/payment-status",
  "/items/sony-a7iii",
  "/list-item",
  "/profile",
  "/notifications",
  "/verification",
  "/verification/consent",
  "/verification/nid-upload",
  "/verification/nid-review",
  "/verification/selfie",
  "/settings",
  "/help",
  "/auth/signup",
  "/auth/login",
  "/admin",
  "/admin/work-list",
  "/admin/identity-verification",
  "/admin/listing-reviews",
  "/admin/bookings",
  "/admin/payments",
  "/admin/handover-return",
  "/admin/users",
  "/admin/notifications",
  "/admin/audit-activity",
];

async function closeSmsInbox(page: Page) {
  const closeButton = page.locator(".sms-drawer.open .sms-drawer-head button").first();
  if (await closeButton.isVisible().catch(() => false)) {
    await closeButton.click();
    await expect(page.locator(".sms-drawer.open")).toHaveCount(0);
  }
}

async function selectRole(page: Page, role: "Renter" | "Owner" | "Admin") {
  await page.locator(".role-switcher:visible select").first().selectOption(role);
}

async function uploadAgreementOtp(page: Page) {
  const otp = await page.locator(".sms-message").first().locator(".sms-otp strong").innerText();
  await closeSmsInbox(page);
  await page.locator(".agreement-otp-entry input").fill(otp);
  await page.getByRole("button", { name: "Verify OTP & Sign" }).click();
}

function contrastRatio(foreground: string, background: string) {
  const luminance = (hex: string) => {
    const channels = hex.match(/[0-9a-f]{2}/gi);
    if (!channels || channels.length !== 3) throw new Error(`Expected a six-digit hex color, received ${hex}.`);
    const [red, green, blue] = channels.map((channel) => {
      const value = Number.parseInt(channel, 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    if (red === undefined || green === undefined || blue === undefined) {
      throw new Error(`Unable to calculate luminance for ${hex}.`);
    }
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

test("Q1 screens fit mobile, tablet, and desktop and retain design tokens", async ({ browser }) => {
  test.setTimeout(420_000);
  const context = await browser.newContext({ timezoneId: "Asia/Dhaka" });
  await context.addInitScript(() => {
    const path = window.location.pathname;
    const role = path.startsWith("/admin") ? "Admin" : path === "/list-item" ? "Owner" : "Renter";
    window.localStorage.setItem("dhar-demo-state", JSON.stringify({
      state: {
        role,
        verificationStatus: "Verified",
        consentAccepted: true,
        nidFrontCaptured: true,
        nidBackCaptured: true,
        selfieCaptured: true,
      },
      version: 0,
    }));
  });
  const page = await context.newPage();
  const runtimeErrors: string[] = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));

  const screenMap = readFileSync("docs/Q1_SCREEN_MAP.md", "utf8");
  const requirementCodes = [...screenMap.matchAll(/^\| `([A-Z]\d\.\d)` \|/gm)].map((match) => match[1]);
  expect(requirementCodes).toHaveLength(56);
  expect(new Set(requirementCodes).size).toBe(56);

  for (const viewport of [{ width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1440, height: 1000 }]) {
    await page.setViewportSize(viewport);
    for (const route of screens) {
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status(), `${route} at ${viewport.width}px`).toBeLessThan(400);
      await expect(page.locator("main").first(), `${route} should render a main screen`).toBeVisible();
      const layout = await page.evaluate(() => ({
        width: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth,
      }));
      expect(layout.documentWidth, `${route} overflows at ${viewport.width}px`).toBeLessThanOrEqual(layout.width);
      expect(layout.bodyWidth, `${route} body overflows at ${viewport.width}px`).toBeLessThanOrEqual(layout.width);
      expect(runtimeErrors, `${route} raised a browser runtime error`).toEqual([]);
    }
  }

  await page.goto("/", { waitUntil: "domcontentloaded" });
  const design = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    return {
      forest: root.getPropertyValue("--forest").trim(),
      emerald: root.getPropertyValue("--emerald").trim(),
      mint: root.getPropertyValue("--mint").trim(),
      canvas: root.getPropertyValue("--canvas").trim(),
      muted: root.getPropertyValue("--muted").trim(),
      mutedAccessible: root.getPropertyValue("--muted-accessible").trim(),
      hind: root.getPropertyValue("--font-hind").trim(),
      inter: root.getPropertyValue("--font-inter").trim(),
    };
  });
  expect(design).toMatchObject({
    forest: "#123b32",
    emerald: "#16866a",
    mint: "#eaf5ef",
    canvas: "#f8f8f4",
    muted: "#747c77",
    mutedAccessible: "#6b746e",
  });
  expect(contrastRatio(design.mutedAccessible, design.canvas)).toBeGreaterThanOrEqual(4.5);
  expect(design.hind).not.toBe("");
  expect(design.inter).not.toBe("");

  await context.close();
});

test("Rafi and Karim complete the golden-path rental through manual settlement", async ({ page }) => {
  test.setTimeout(180_000);
  await page.clock.setFixedTime(new Date("2026-12-30T03:00:00.000Z"));
  await page.goto("/auth/signup");
  await page.waitForLoadState("networkidle");

  await page.locator(".auth-field input").fill("+880 1712 345 428");
  await expect(page.locator(".auth-field input")).toHaveValue("+880 1712 345 428");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("OTP digit 1")).toBeVisible();
  for (const [index, digit] of [..."482196"].entries()) {
    await page.getByLabel(`OTP digit ${index + 1}`).fill(digit);
  }
  await closeSmsInbox(page);
  await page.getByRole("button", { name: /OTP যাচাই করুন/ }).click();
  await expect(page.getByRole("heading", { name: "স্বাগতম!" })).toBeVisible();
  await closeSmsInbox(page);
  await page.getByRole("link", { name: /Identity Verification এ যান/ }).click();
  await page.waitForURL(/\/verification\/consent/);

  await expect(page.getByRole("heading", { name: /দস্তাবেজ জমা দেওয়ার আগে/ })).toBeVisible();
  await expect(page.locator(".consent-continue")).toHaveClass(/disabled/);
  await page.locator(".consent-checkbox input").check();
  await page.locator(".consent-continue").click();
  await page.waitForURL(/\/verification\/nid-upload/);

  await expect(page.locator(".nid-capture-card")).toHaveCount(2);
  for (const index of [0, 1]) {
    await page.locator(".nid-capture-card").nth(index).locator('input[type="file"]').nth(1).setInputFiles(testImage);
    await expect(page.locator(".nid-capture-card").nth(index).locator(".capture-success")).toBeVisible({ timeout: 10_000 });
  }
  await page.getByRole("link", { name: /তথ্য পর্যালোচনা করুন/ }).click();
  await expect(page.getByText("Awaiting manual administrator review")).toBeVisible();
  await page.getByRole("link", { name: /Live Selfie এ যান/ }).click();
  await page.locator('input[type="file"]').setInputFiles(testImage);
  await expect(page.getByRole("button", { name: /Submit for review/ })).toBeVisible();
  await page.getByRole("button", { name: /Submit for review/ }).click();
  await expect(page.locator(".submission-status")).toContainText("Awaiting manual administrator review");
  await closeSmsInbox(page);

  await selectRole(page, "Admin");
  await page.goto("/admin/identity-verification");
  await page.getByRole("button", { name: "Approve", exact: true }).click();
  await page.locator(".confirmation-modal textarea").fill("NID mock and selfie reviewed; name and date of birth match.");
  await page.locator(".confirmation-modal .confirmation-check input").check();
  await page.locator(".confirmation-modal").getByRole("button", { name: "Approve" }).click();
  await closeSmsInbox(page);

  await selectRole(page, "Owner");
  await page.goto("/list-item");
  await expect(page.getByRole("heading", { name: /আপনার সরঞ্জাম লিস্ট করুন/ })).toBeVisible();
  await page.locator(".listing-wizard-footer .button-primary").click();
  await page.getByPlaceholder("যেমন: Sony A7 III + 50mm lens").fill("Sony A7 III + 50mm lens");
  await page.getByPlaceholder("Sony", { exact: true }).fill("Sony");
  await page.getByPlaceholder("A7 III", { exact: true }).fill("A7 III");
  await page.getByPlaceholder(/ব্যবহার, কার্যকারিতা/).fill("Well-maintained camera, inspected before every rental.");
  await page.getByPlaceholder("Battery, charger, 50mm lens").fill("Battery, charger, 50mm lens");
  await page.locator(".listing-wizard-footer .button-primary").click();
  await page.locator(".pricing-form .money-input input").nth(0).fill("1000");
  await page.locator(".pricing-form .money-input input").nth(1).fill("100000");
  await page.locator(".pricing-form .money-input input").nth(2).fill("8000");
  await page.locator(".listing-wizard-footer .button-primary").click();
  for (const index of [0, 1]) {
    await page.locator(".photo-slot").nth(index).locator('input[type="file"]').nth(1).setInputFiles(testImage);
  }
  await expect(page.locator(".photo-slot.filled")).toHaveCount(2);
  await page.locator(".listing-wizard-footer .button-primary").click();
  await expect(page.getByRole("heading", { name: /অ্যাডমিন পর্যালোচনার জন্য জমা হয়েছে/ })).toBeVisible();
  const listingReference = await page.locator(".submitted-reference strong").innerText();

  await selectRole(page, "Admin");
  await page.goto("/admin/listing-reviews");
  await page.getByRole("button", { name: "Review", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Sony A7 III + 50mm lens" })).toBeVisible();
  await page.getByRole("button", { name: "Approve", exact: true }).click();
  await page.locator(".confirmation-modal textarea").fill("Photos and equipment details reviewed; listing approved.");
  await page.locator(".confirmation-modal .confirmation-check input").check();
  await page.locator(".confirmation-modal").getByRole("button", { name: "Approve" }).click();
  await closeSmsInbox(page);
  await page.goto("/explore");
  const approvedListing = page.locator(".listing-card").filter({
    has: page.locator(`a[href="/items/${listingReference}"]`),
  });
  await expect(approvedListing).toBeVisible();
  await page.goto(`/items/${listingReference}`);
  await expect(page.getByRole("heading", { name: "Sony A7 III + 50mm lens" })).toBeVisible();

  await selectRole(page, "Renter");
  const startDate = await page.evaluate(() => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  });
  const shiftDate = (value: string, days: number) => {
    const date = new Date(`${value}T12:00:00+06:00`);
    date.setDate(date.getDate() + days);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };
  const startField = page.getByLabel("Rental start date");
  const endField = page.getByLabel("Rental end date");
  await startField.fill(startDate);
  await endField.fill(shiftDate(startDate, 8));
  await expect(page.getByText("একটি ভাড়া সর্বোচ্চ ৭ দিন হতে পারে।")).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue to Request" })).toBeDisabled();
  await endField.fill(shiftDate(startDate, 3));
  await expect(page.locator(".full-cost-breakdown")).toContainText("৳ 11,000");
  await page.locator(".rules-acceptance input").check();
  await page.getByRole("button", { name: "Continue to Request" }).click();
  await page.getByPlaceholder(/যেমন: একদিনের/).fill("Family event photography");
  await page.getByRole("button", { name: "Send rental request" }).click();
  const createdBooking = await page.evaluate((itemId) => {
    const persisted = JSON.parse(window.localStorage.getItem("dhar-demo-state") ?? "{}") as {
      state?: { bookings?: Array<{ id: string; itemId?: string; renterName?: string }> };
    };
    return persisted.state?.bookings?.find((booking) => booking.itemId === itemId && booking.renterName === "Rafi Ahmed") ?? null;
  }, listingReference);
  if (!createdBooking) throw new Error("The rental request was not persisted.");
  const bookingId = createdBooking.id;
  await closeSmsInbox(page);
  await page.goto(`/bookings/${bookingId}`);
  await expect(page.getByRole("heading", { name: /Rental request sent/ })).toBeVisible();
  expect(bookingId).toMatch(/^BK-/);

  await selectRole(page, "Owner");
  await page.getByRole("button", { name: /Accept Request/ }).click();
  await page.getByRole("button", { name: "Confirm acceptance" }).click();
  await closeSmsInbox(page);
  await page.goto(`/bookings/${bookingId}/agreement`);
  await page.locator(".agreement-signing-panel input[type=checkbox]").nth(0).check();
  await page.locator(".agreement-signing-panel input[type=checkbox]").nth(1).check();
  await page.getByRole("button", { name: "Send signing OTP" }).click();
  await uploadAgreementOtp(page);
  await expect(page.getByText("Owner signature recorded")).toBeVisible();

  await selectRole(page, "Renter");
  await page.locator(".agreement-signing-panel input[type=checkbox]").nth(0).check();
  await page.locator(".agreement-signing-panel input[type=checkbox]").nth(1).check();
  await page.getByRole("button", { name: "Send signing OTP" }).click();
  await uploadAgreementOtp(page);
  await expect(page.getByText("Renter signature recorded")).toBeVisible();
  await expect(page.getByText("Payment CTA unlocked")).toBeVisible();
  await closeSmsInbox(page);

  await page.goto(`/bookings/${bookingId}`);
  await page.getByRole("button", { name: /Pay test/ }).click();
  await page.getByLabel("Provider result").selectOption("success");
  await page.getByRole("link", { name: /Pay to Confirm Booking/ }).click();
  await expect(page.getByText("৳ 11,000", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Continue securely/ }).click();
  await page.getByRole("button", { name: "Check status again" }).click();
  await expect(page.getByRole("heading", { name: "Payment successful" })).toBeVisible();
  await expect(page.getByText("Payment Verified — Pending Manual Settlement")).toBeVisible();

  await selectRole(page, "Owner");
  await page.goto(`/bookings/${bookingId}/handover`);
  await expect(page.locator(".handover-identity-card")).toBeVisible();
  await page.getByRole("button", { name: "Matches" }).click();
  await selectRole(page, "Renter");
  await expect(page.locator(".handover-check-item")).toHaveCount(6);
  for (const item of await page.locator(".handover-check-item").all()) {
    await item.getByRole("button", { name: "Yes" }).click();
  }
  await page.locator(".handover-test-confirmation input").check();
  const handoverPhotos = page.locator(".handover-photo-comparison");
  await expect(handoverPhotos).toHaveCount(2);
  for (const photo of await handoverPhotos.all()) {
    await photo.locator('input[type="file"]').setInputFiles(testImage);
  }
  await expect(page.locator(".handover-completion-count")).toContainText("100% complete");
  await page.getByRole("button", { name: "Renter Agree" }).click();
  await selectRole(page, "Owner");
  await page.getByRole("button", { name: "Owner Agree" }).click();
  await expect(page.getByRole("heading", { name: "Active Rental" })).toBeVisible();

  await selectRole(page, "Renter");
  await page.goto(`/bookings/${bookingId}/return`);
  await page.getByRole("button", { name: "Start Return" }).click();
  await expect(page.getByRole("heading", { name: "Return inspection in progress" })).toBeVisible();
  await selectRole(page, "Owner");
  for (const item of await page.locator(".return-checklist .handover-check-item").all()) {
    await item.getByRole("button", { name: "Yes" }).click();
  }
  const returnPhotos = page.locator(".return-photo-grid .handover-photo-comparison");
  await expect(returnPhotos).toHaveCount(2);
  for (const photo of await returnPhotos.all()) {
    await photo.locator('input[type="file"]').setInputFiles(testImage);
  }
  await page.getByRole("button", { name: "All fine" }).click();
  await expect(page.getByRole("heading", { name: "Completed · Return Verified" })).toBeVisible();
  await closeSmsInbox(page);

  await selectRole(page, "Admin");
  await page.goto("/admin/work-list");
  await expect(page.getByText("Manual financial settlement pending")).toBeVisible();
  await page.goto("/admin/payments");
  await expect(page.getByText(bookingId).first()).toBeVisible();
  await contextCloseAfterTest(page);
});

async function contextCloseAfterTest(page: Page) {
  await page.context().close();
}
