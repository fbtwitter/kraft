import { expect, test } from "@playwright/test";

test("active navigation follows client navigation between home and Experiments", async ({
  page,
}) => {
  await page.goto("/");
  const experiments = page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Experiments", exact: true });
  await expect(experiments).not.toHaveAttribute("aria-current");
  await experiments.click();
  await expect(page).toHaveURL(/\/experiments\/?$/);
  await expect(experiments).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "kraft", exact: true }).first().click();
  await expect(page).toHaveURL(/\/$/);
  await expect(experiments).not.toHaveAttribute("aria-current");
});

test("shell navigation, collection headings and related experiments", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  const featuredTitle = await page.locator("#featured-title").textContent();
  expect(featuredTitle?.trim()).toBe("Grouped Activity History");
  await page.goto("/experiments");
  const collectionLink = page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Experiments" });
  await expect(collectionLink).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".listing-card h2")).toHaveCount(0);
  expect(await page.locator(".listing-card h3").count()).toBeGreaterThan(3);
  await page.goto("/experiments/activity-history");
  const related = page.getByRole("region", {
    name: "More in Lists & planning",
  });
  await expect(related.getByRole("link")).toHaveCount(2);
  const destinations = await related
    .getByRole("link")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(destinations).not.toContain("/experiments/activity-history");
  await related.getByRole("link").first().click();
  await expect(page).toHaveURL(destinations[0]!);
  await expect(page.locator(".hdr-nav a[aria-current=page]")).toHaveText(
    "Experiments",
  );
});

test("hero leads to the live featured demo and the page links feedback and categories", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const play = page.locator(".hero-actions .btn.primary");
  await expect(play).toContainText("Try Grouped Activity History");
  await expect(play).toHaveAttribute("href", "#experiments");
  await expect(page.locator(".hero-actions .btn")).toHaveCount(1);
  const stage = page.locator(".featured-stage");
  await expect(page.locator(".stage-caption")).toContainText(/live demo/i);
  await expect(stage.locator("astro-island")).toBeVisible();
  await expect(stage.getByRole("button").first()).toBeEnabled();
  await expect(page.locator(".featured-details")).toHaveCount(0);
  await expect(page.locator(".featured-hints li")).toHaveCount(3);
  const demoTop = await stage.evaluate((el) => el.getBoundingClientRect().top);
  expect(demoTop).toBeLessThan(900);
  const feedback = page.getByRole("link", { name: /Give feedback on GitHub/ });
  await expect(feedback).toContainText("opens in a new tab");
  await expect(feedback).toHaveClass(/btn/);
  await expect(page.locator(".featured-links .btn")).toHaveCount(2);
  await expect(page.locator(".experiment-tags a.chip")).toHaveCount(1);
  const href = (await feedback.getAttribute("href"))!;
  expect(href).toContain("https://github.com/fbtwitter/kraft/issues/new");
  expect(decodeURIComponent(href)).toContain(
    "Feedback: Grouped Activity History",
  );
  const categories = page.locator(".catalog-categories a");
  expect(await categories.count()).toBeGreaterThan(1);
  await categories.first().click();
  await expect(page).toHaveURL(/\/experiments\?category=/);
});

test("mobile shows the demo before its links and keeps category browsing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".code-fragment")).toHaveCount(0);
  const order = await page.evaluate(() => {
    const top = (selector: string) =>
      document.querySelector(selector)!.getBoundingClientRect().top;
    return {
      demo: top(".featured-demo"),
      links: top(".featured-links"),
    };
  });
  expect(order.demo).toBeLessThan(order.links);
  expect(order.demo).toBeLessThan(1000);
  await expect(page.locator(".catalog-categories a").first()).toBeVisible();
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip live demo" });
  await expect(skip).toHaveAttribute("href", "#more-title");
});

test("homepage scrolls natively: no snapping, Home returns to the top", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 500 });
  await page.goto("/");
  await expect(page.locator("html")).toHaveCSS("scroll-snap-type", "none");
  await page.mouse.move(600, 300);
  const positions: number[] = [];
  for (let step = 0; step < 4; step++) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(250);
    positions.push(await page.evaluate(() => Math.round(scrollY)));
  }
  expect(positions[3]).toBeGreaterThan(positions[0]);
  expect(positions.every((y, i) => i === 0 || y >= positions[i - 1]!)).toBe(
    true,
  );
  await page.keyboard.press("Home");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test("plotter dials redraw the hero curve and the headline stays accessible", async ({
  page,
}) => {
  await page.goto("/");
  const path = page.locator("#plot-path");
  const before = await path.getAttribute("d");
  const waveA = page.locator('[data-plot="a"]');
  await waveA.fill("5");
  await expect(page.locator('[data-out="a"]')).toHaveText("5");
  await expect.poll(() => path.getAttribute("d")).not.toBe(before);
  await expect
    .poll(() => page.locator("#plot-pen").getAttribute("cx"))
    .not.toBeNull();
  await page.locator('[data-plot="phase"]').fill("0");
  await expect(page.locator('[data-out="phase"]')).toHaveText("0°");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "What happens if we try this?",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(path).toHaveCSS("animation-name", "none");
});

test("experiment pages keep the band, actions, demo and footer in order", async ({
  page,
}) => {
  for (const width of [390, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/experiments/counter");
    const tops = await page.evaluate(() => {
      const top = (selector: string) =>
        document.querySelector(selector)!.getBoundingClientRect().top + scrollY;
      return {
        band: top(".lab-band"),
        actions: top('nav[aria-label="Experiment actions"]'),
        stage: top(".experiment-stage"),
        footer: top(".ftr"),
        hasDescription: !!document
          .querySelector(".lab-band p")
          ?.textContent?.trim(),
      };
    });
    expect(tops.band).toBeLessThan(tops.actions);
    expect(tops.actions).toBeLessThan(tops.stage);
    expect(tops.stage).toBeLessThan(tops.footer);
    expect(tops.hasDescription).toBe(true);
  }
});

test("cards invert and turn their ring mark on hover without resizing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const card = page.locator(".experiment-card").first();
  await card.scrollIntoViewIfNeeded();
  const before = await card.boundingBox();
  await card.hover();
  await expect
    .poll(() =>
      card.evaluate((el) =>
        getComputedStyle(el).getPropertyValue("--ring-turn"),
      ),
    )
    .toBe("180deg");
  const after = await card.boundingBox();
  expect(after!.width).toBe(before!.width);
  expect(after!.height).toBe(before!.height);
});

test("content below the fold fades in once and stays visible without motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const cards = page.locator(".experiment-card").first();
  await expect(cards).toHaveAttribute("data-reveal", "pending");
  await cards.scrollIntoViewIfNeeded();
  await expect(cards).toHaveAttribute("data-reveal", "done");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator("[data-reveal]")).toHaveCount(0);
});
