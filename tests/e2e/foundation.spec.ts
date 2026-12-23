import { expect, test } from "@playwright/test";

test.describe("ETHERIA MVP Full Journey", () => {
  test("completes Nexus -> Verdant Hollow -> Verdant Sigil -> Shrine -> Journal -> Map -> Nexus -> Continue persistence flow without errors", async ({
    page,
  }) => {
    test.setTimeout(240_000);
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

    // 2. Start New Journey -> launches live 3D Arrival Cinematic ("Welcome to Etheria") in The Nexus
    await page.getByRole("link", { name: "New Journey" }).click();
    await expect(page).toHaveURL(/\/play\?mode=new/);

    // Wait for 3D canvas & Arrival Cinematic overlay, then skip cleanly into Nexus gameplay
    await expect(page.locator("canvas")).toBeVisible({ timeout: 20_000 });
    await expect(
      page.getByRole("region", { name: "Arrival Cinematic: Welcome to Etheria" }),
    ).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("button", { name: /Skip Intro/i })).toBeVisible();
    await page.keyboard.press("Space");
    await expect(
      page.getByRole("region", { name: "Arrival Cinematic: Welcome to Etheria" }),
    ).not.toBeVisible({ timeout: 10_000 });
    await expect(page.getByText("The Nexus", { exact: true }).first()).toBeVisible({
      timeout: 15_000,
    });

    // Verify Pause Menu offers "Replay Arrival Cinematic" in The Nexus and skips cleanly
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Pause Menu" })).toBeVisible();
    await page.getByRole("button", { name: "Replay Arrival Cinematic" }).click();
    await expect(
      page.getByRole("region", { name: "Arrival Cinematic: Welcome to Etheria" }),
    ).toBeVisible({ timeout: 10_000 });
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("region", { name: "Arrival Cinematic: Welcome to Etheria" }),
    ).not.toBeVisible({ timeout: 10_000 });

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

    // 2b. Verify Rapier non-walkthrough solid collision against The World Tree trunk
    await page.evaluate(() => {
      (
        window as unknown as { __ETHERIA_DEBUG__: { teleport: (x: number, z: number) => void } }
      ).__ETHERIA_DEBUG__.teleport(0, 4.6);
    });
    await page.waitForTimeout(200);
    await page.keyboard.down("KeyW");
    await page.waitForTimeout(1100);
    await page.keyboard.up("KeyW");
    const posAfterTreeBump = await page.evaluate(() =>
      (
        window as unknown as {
          __ETHERIA_DEBUG__: { getPosition: () => { x: number; y: number; z: number } };
        }
      ).__ETHERIA_DEBUG__.getPosition(),
    );
    const distFromWorldTree = Math.hypot(posAfterTreeBump.x, posAfterTreeBump.z);
    console.log("[COLLISION] World Tree stop pos:", JSON.stringify(posAfterTreeBump));
    // Must have moved forward from z=4.6 yet remain blocked outside the solid trunk radius (>= 2.1m)
    expect(posAfterTreeBump.z).toBeLessThan(4.2);
    expect(distFromWorldTree).toBeGreaterThanOrEqual(2.1);

    // 2c. Commune with the sculpted World Tree to unlock canonical memory ("Bark of the Living Conduit")
    await expect(page.getByText(/Commune with The World Tree/i)).toBeVisible({ timeout: 10_000 });
    await page.keyboard.press("KeyE");
    await expect(page.getByRole("dialog", { name: "Heart of The Nexus" })).toBeVisible({
      timeout: 10_000,
    });
    await page.getByRole("button", { name: /Continue/i }).click();

    // 2d. Visit Traveler's Rest and switch traveler archetype to Archivist
    await page.evaluate(() => {
      (
        window as unknown as { __ETHERIA_DEBUG__: { teleport: (x: number, z: number) => void } }
      ).__ETHERIA_DEBUG__.teleport(14, 6.2);
    });
    await expect(page.getByText(/Rest at Traveler's Rest/i)).toBeVisible({ timeout: 10_000 });
    await page.keyboard.press("KeyE");
    await expect(page.getByRole("dialog", { name: "Traveler's Rest" })).toBeVisible({
      timeout: 10_000,
    });
    const archivistRadio = page.getByRole("radio", { name: /Archivist/i });
    await archivistRadio.click();
    await expect(archivistRadio).toHaveAttribute("aria-checked", "true");
    await page.getByRole("button", { name: /Return to Nexus/i }).click();

    // 2e. Inspect The Observatory Astrolabe -> triggers Hybrid 3D Celestial Horizon Zoom-Out Vista
    await page.evaluate(() => {
      (
        window as unknown as { __ETHERIA_DEBUG__: { teleport: (x: number, z: number) => void } }
      ).__ETHERIA_DEBUG__.teleport(-13, -10.5);
    });
    await expect(page.getByText(/Inspect Observatory Astrolabe/i)).toBeVisible({ timeout: 10_000 });
    await page.keyboard.press("KeyE");
    await expect(
      page.getByRole("dialog", { name: "Observatory Celestial Horizon Vista" }),
    ).toBeVisible({ timeout: 10_000 });
    await page.getByRole("button", { name: "Verdant Hollow" }).click();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("dialog", { name: "Observatory Celestial Horizon Vista" }),
    ).not.toBeVisible();

    // 3. Test Warm Aged-Parchment Field Journal Book (all 5 ribbon chapters including newly unlocked World Tree memory)
    await page.keyboard.press("KeyJ");
    await expect(page.getByRole("dialog", { name: "Explorer's Journal" })).toBeVisible();
    await page.getByRole("button", { name: "Memories" }).click();
    await expect(page.getByRole("heading", { name: "Bark of the Living Conduit" })).toBeVisible();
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

    // Confirm Verdant Hollow loaded independently, arrival banner appeared, and loading transition cleared
    await expect(page.getByText("Verdant Hollow", { exact: true }).first()).toBeVisible({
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

    // 5b. Verify Rapier non-walkthrough solid collision against the Abandoned Watermill building
    await page.evaluate(() => {
      (
        window as unknown as { __ETHERIA_DEBUG__: { teleport: (x: number, z: number) => void } }
      ).__ETHERIA_DEBUG__.teleport(-15.5, 10.4);
    });
    await page.waitForTimeout(200);
    await page.keyboard.down("KeyW");
    await page.waitForTimeout(1100);
    await page.keyboard.up("KeyW");
    const posAfterMillBump = await page.evaluate(() =>
      (
        window as unknown as {
          __ETHERIA_DEBUG__: { getPosition: () => { x: number; y: number; z: number } };
        }
      ).__ETHERIA_DEBUG__.getPosition(),
    );
    console.log("[COLLISION] Watermill stop pos:", JSON.stringify(posAfterMillBump));
    // Watermill sits at (-15.5, 6.8) with z half-extent 1.6m -> walking north must stop outside z >= 7.8
    expect(posAfterMillBump.z).toBeLessThan(10.0);
    expect(posAfterMillBump.z).toBeGreaterThanOrEqual(7.8);

    // 5b-ii. Inspect Abandoned Watermill to unlock "The Millwright's Turning Wheel" & clue node
    await expect(page.getByText(/Inspect Abandoned Watermill/i)).toBeVisible({ timeout: 10_000 });
    await page.keyboard.press("KeyE");
    await expect(page.getByRole("dialog", { name: "The Millwright's Turning Wheel" })).toBeVisible({
      timeout: 10_000,
    });
    await page.getByRole("button", { name: /Continue/i }).click();

    // 5c. Kindle an ancient trail brazier with [E] and verify prompt clears once lit
    await page.evaluate(() => {
      (
        window as unknown as { __ETHERIA_DEBUG__: { teleport: (x: number, z: number) => void } }
      ).__ETHERIA_DEBUG__.teleport(-3.4, 27.0);
    });
    await expect(page.getByText(/Kindle Oldroot Trail Brazier/i)).toBeVisible({ timeout: 10_000 });
    await page.keyboard.press("KeyE");
    await expect(page.getByText(/Oldroot Trail Brazier Kindled/i)).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/Kindle Oldroot Trail Brazier/i)).not.toBeVisible({
      timeout: 5_000,
    });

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

    // 7. Awaken Whispering Shrine with the Verdant Sigil -> triggers brief Shrine Awakening highlight -> "The Channel Remembers"
    await page.evaluate(() => {
      (
        window as unknown as { __ETHERIA_DEBUG__: { teleport: (x: number, z: number) => void } }
      ).__ETHERIA_DEBUG__.teleport(0, -16.5);
    });
    await expect(page.getByText(/Awaken Whispering Shrine Altar/i)).toBeVisible({
      timeout: 10_000,
    });
    await page.keyboard.press("KeyE");
    await expect(page.getByRole("region", { name: "Shrine Awakening" })).toBeVisible({
      timeout: 10_000,
    });
    await page.keyboard.press("Space");
    await expect(page.getByRole("dialog", { name: "The Channel Remembers" })).toBeVisible({
      timeout: 15_000,
    });
    await page.getByRole("button", { name: /Continue/i }).click();

    // 8. Verify Journal recorded Verdant Sigil, Awakened resonance & interactive Mystery Clue Graph node
    await page.keyboard.press("KeyJ");
    await page.getByRole("button", { name: "Artifacts" }).click();
    await expect(page.getByRole("heading", { name: "Verdant Sigil" })).toBeVisible();
    await expect(page.getByText("Resonant", { exact: true })).toBeVisible();
    await expect(page.getByText("Radiant", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Mysteries" }).click();
    await page.getByRole("button", { name: "Inspect clue: The Millwright's Triad" }).click();
    await expect(page.getByText("◆ The Millwright's Triad", { exact: true })).toBeVisible();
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
    await expect(page.getByText("The Nexus", { exact: true }).first()).toBeVisible({
      timeout: 20_000,
    });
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

    // 10. Reload back to Title Screen and verify Continue button & persisted progress (Continue bypasses New Journey intro!)
    await page.goto("/");
    const continueBtn = page.getByRole("link", { name: "Continue" });
    await expect(continueBtn).toBeVisible({ timeout: 10_000 });
    await continueBtn.click();
    await expect(page.getByText("The Nexus", { exact: true }).first()).toBeVisible({
      timeout: 20_000,
    });
    await expect(
      page.getByRole("region", { name: "Arrival Cinematic: Welcome to Etheria" }),
    ).not.toBeVisible();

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

    const heroIslandRes = await request.head("/assets/models/islands/floating-island-hero.glb");
    expect(heroIslandRes.status()).toBe(200);
    const spireIslandRes = await request.head("/assets/models/islands/floating-island-spire.glb");
    expect(spireIslandRes.status()).toBe(200);

    await page.goto("/credits");
    await expect(page.getByText("Corey Daniels")).toBeVisible();
    await expect(page.getByText("J-Toastie")).toBeVisible();

    await page.goto("/settings");
    const highPreset = page.getByRole("radio", { name: /High/i });
    await highPreset.click();
    await expect(highPreset).toHaveAttribute("aria-checked", "true");

    const duskMood = page.getByRole("radio", { name: /Golden Dusk/i });
    await duskMood.click();
    await expect(duskMood).toHaveAttribute("aria-checked", "true");

    const switches = page.getByRole("switch");
    await switches.first().click();
    await expect(switches.first()).toHaveAttribute("aria-checked", "true");

    expect(pageErrors).toEqual([]);
  });
});
