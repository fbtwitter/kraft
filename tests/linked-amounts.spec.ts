import { expect, test } from "@playwright/test";

test("linked amounts preserve the edited field and apply rounding and limits", async ({
  page,
}) => {
  await page.goto("/experiments/linked-amounts/island");
  await page.locator("astro-island[ssr]").waitFor({ state: "detached" });
  const credits = page.getByLabel("Credits", { exact: true });
  const units = page.getByLabel("Units", { exact: true });
  const status = page.getByRole("status");
  await units.fill("0,0001");
  await expect(credits).toHaveValue("124");
  await page.getByRole("button", { name: "Sell units", exact: true }).click();
  await expect(units).toHaveValue("0,0001");
  await expect(credits).toHaveValue("120");
  await page.getByRole("button", { name: "Sell all", exact: true }).click();
  await expect(units).toHaveValue("0.4321");
  await units.fill("0.4322");
  await expect(status).toContainText("exceeds the sample unit balance");
  await units.fill("0.00001");
  await expect(status).toContainText("up to four decimal places");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await credits.fill("250001");
  await expect(status).toContainText("exceeds the sample wallet balance");
  await page.getByRole("button", { name: "Use maximum", exact: true }).click();
  await expect(units).toHaveValue("0.2025");
  await expect(credits).toHaveValue("250000");
  await credits.fill("");
  await expect(units).toHaveValue("");
  await expect(status).toContainText("Enter an amount");
  await credits.fill("1");
  await expect(status).toContainText("minimum quantity");
  await credits.fill("abc");
  await expect(status).toContainText("Use whole credits");
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});
