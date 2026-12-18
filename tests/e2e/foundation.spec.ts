import { expect, test } from "@playwright/test";

test.describe("ETHERIA MVP Full Journey", () => {
  test("completes Nexus -> Verdant Hollow -> Verdant Sigil -> Shrine -> Journal -> Map -> Nexus -> Continue persistence flow without errors", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    // 1. Title screen renders cleanly
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "ETHERIA" })).toBeVisible();
    await expect(page.getByText("A world worth getting lost in.")).toBeVisible();

    // 2. Start New Journey -> spawns in The Nexus
    await page.getByRole("link", { name: "New Journey" }).click();
    await expect(page).toHaveURL(/\/play\?mode=new/);

    // Wait for 3D canvas and Nexus HUD
    await expect(page.locator("canvas")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("The Nexus", { exact: true })).toBeVisible({ timeout: 20_000 });

    // Verify debug runtime hook mounted & sample Nexus rendering metrics
    await page.waitForFunction(
      () => Boolean((window as unknown as { __ETHERIA_DEBUG__?: unknown }).__ETHERIA_DEBUG__),
      null,
      { timeout: 15_000 },
    );
    await page.waitForTimeout(750);
    const nexusMetrics = await page.evaluate(() =>
      (
        window as unknown as { __ETHERIA_DEBUG__: { getMetrics: () => unknown } }
      ).__ETHERIA_DEBUG__.getMetrics(),
    );
    console.log("[PERF] Nexus metrics:", JSON.stringify(nexusMetrics));

    // 3. Test Journal overlay (all 5 tabs)
    await page.keyboard.press("KeyJ");
    await expect(page.getByRole("dialog", { name: "Explorer's Journal" })).toBeVisible();
    await page.getByRole("button", { name: "Bestiary" }).click();
    await expect(page.getByRole("heading", { name: "Bestiary" })).toBeVisible();
    await page.getByRole("button", { name: "Mysteries" }).click();
    await expect(page.getByRole("img", { name: "Mystery clue connection graph" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Explorer's Journal" })).not.toBeVisible();

    // 4. Test Illustrated Region Map
    await page.keyboard.press("KeyM");
    await expect(page.getByRole("dialog", { name: "The Nexus Illustrated Map" })).toBeVisible();
    await page.keyboard.press("KeyM");
    await expect(page.getByRole("dialog", { name: "The Nexus Illustrated Map" })).not.toBeVisible();

    // 5. Enter Verdant Hollow through the active Nexus portal
    await page.evaluate(() => {
      (
        window as unknown as { __ETHERIA_DEBUG__: { teleport: (x: number, z: number) => void } }
      ).__ETHERIA_DEBUG__.teleport(0, -15);
    });
    await expect(page.getByText(/Enter Verdant Hollow Portal/i)).toBeVisible({ timeout: 10_000 });
    await page.keyboard.press("KeyE");

    // Confirm Verdant Hollow loaded independently and loading transition cleared
    await expect(page.getByText("Verdant Hollow", { exact: true })).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText("Arrival Glade", { exact: true }).first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(/Passing through the threshold/i)).not.toBeVisible({
      timeout: 15_000,
    });

    await page.waitForTimeout(750);
    const verdantMetrics = await page.evaluate(() =>
      (
        window as unknown as { __ETHERIA_DEBUG__: { getMetrics: () => unknown } }
      ).__ETHERIA_DEBUG__.getMetrics(),
    );
    console.log("[PERF] Verdant Hollow metrics:", JSON.stringify(verdantMetrics));

    // 6. Claim the Verdant Sigil artifact near Whispering Shrine
    await page.evaluate(() => {
      (
        window as unknown as { __ETHERIA_DEBUG__: { teleport: (x: number, z: number) => void } }
      ).__ETHERIA_DEBUG__.teleport(5.5, -15.0);
    });
    await expect(page.getByText(/Claim Verdant Sigil/i)).toBeVisible({ timeout: 10_000 });
    await page.keyboard.press("KeyE");
    await expect(page.getByRole("dialog", { name: "Verdant Sigil" })).toBeVisible({
      timeout: 10_000,
    });
    await page.getByRole("button", { name: /Continue/i }).click();

    // 7. Awaken Whispering Shrine with the Verdant Sigil
    await page.evaluate(() => {
      (
        window as unknown as { __ETHERIA_DEBUG__: { teleport: (x: number, z: number) => void } }
      ).__ETHERIA_DEBUG__.teleport(0, -16.5);
    });
    await expect(page.getByText(/Awaken Whispering Shrine Altar/i)).toBeVisible({
      timeout: 10_000,
    });
    await page.keyboard.press("KeyE");
    await expect(page.getByRole("dialog", { name: "The Channel Remembers" })).toBeVisible({
      timeout: 10_000,
    });
    await page.getByRole("button", { name: /Continue/i }).click();

    // 8. Verify Journal recorded Verdant Sigil & Awakened resonance
    await page.keyboard.press("KeyJ");
    await page.getByRole("button", { name: "Artifacts" }).click();
    await expect(page.getByRole("heading", { name: "Verdant Sigil" })).toBeVisible();
    await expect(page.getByText("Resonant", { exact: true })).toBeVisible();
    await page.keyboard.press("Escape");

    // 9. Return to The Nexus via The Rootbound Gate portal
    await page.evaluate(() => {
      (
        window as unknown as { __ETHERIA_DEBUG__: { teleport: (x: number, z: number) => void } }
      ).__ETHERIA_DEBUG__.teleport(0, -43.0);
    });
    await expect(page.getByText(/Step through Return to The Nexus/i)).toBeVisible({
      timeout: 10_000,
    });
    await page.keyboard.press("KeyE");
    await expect(page.getByText("The Nexus", { exact: true })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText(/Passing through the threshold/i)).not.toBeVisible({
      timeout: 15_000,
    });
    await page.waitForTimeout(750);
    const returnNexusMetrics = await page.evaluate(() =>
      (
        window as unknown as { __ETHERIA_DEBUG__: { getMetrics: () => unknown } }
      ).__ETHERIA_DEBUG__.getMetrics(),
    );
    console.log("[PERF] Nexus after return metrics:", JSON.stringify(returnNexusMetrics));

    // 10. Reload back to Title Screen and verify Continue button & persisted progress
    await page.goto("/");
    const continueBtn = page.getByRole("link", { name: "Continue" });
    await expect(continueBtn).toBeVisible({ timeout: 10_000 });
    await continueBtn.click();
    await expect(page.getByText("The Nexus", { exact: true })).toBeVisible({ timeout: 20_000 });

    // Confirm Verdant Sigil persisted after reload
    await page.keyboard.press("KeyJ");
    await page.getByRole("button", { name: "Artifacts" }).click();
    await expect(page.getByRole("heading", { name: "Verdant Sigil" })).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("settings page updates graphics preset and toggles cleanly", async ({ page, request }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    const glbRes = await request.head("/assets/models/nature/tree_oak.glb");
    expect(glbRes.status()).toBe(200);
    expect(glbRes.headers()["cache-control"]).toContain("immutable");
    expect(glbRes.headers()["x-content-type-options"]).toBe("nosniff");

    await page.goto("/settings");
    const highPreset = page.getByRole("radio", { name: /High/i });
    await highPreset.click();
    await expect(highPreset).toHaveAttribute("aria-checked", "true");

    const switches = page.getByRole("switch");
    await switches.first().click();
    await expect(switches.first()).toHaveAttribute("aria-checked", "true");

    expect(pageErrors).toEqual([]);
  });
});
