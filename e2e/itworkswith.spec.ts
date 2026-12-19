import { test, expect } from "@playwright/test";

test.describe("It Works With E2E", () => {
  test("first-time intro skip, public navigation, search, theme toggle, and unauthorized admin guard", async ({
    page,
  }) => {
    await page.goto("/");

    // First-time visitor sees THE INCIDENT intro and can skip
    const intro = page.getByTestId("cinematic-intro");
    await expect(intro).toBeVisible();
    await page.getByTestId("intro-skip-btn").click();
    await expect(intro).toBeHidden();

    // Returning reload does not replay intro
    await page.reload();
    await expect(page.getByTestId("cinematic-intro")).toBeHidden();

    // Homepage content & navigation
    await expect(page.getByRole("heading", { name: "It Works With" })).toBeVisible();

    // Theme switching
    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).toHaveClass(/dark/);

    // Article listing & detail
    await page.getByRole("link", { name: "Articles" }).first().click();
    await expect(page).toHaveURL(/\/articles/);
    await page.getByRole("link", { name: /Hardening Kubernetes/i }).first().click();
    await expect(page).toHaveURL(/\/articles\/hardening-kubernetes-admission-trivy-gates/);

    // Search
    await page.goto("/search");
    await page.getByTestId("search-input").fill("Terraform");
    await expect(page.getByText(/Designing Multi-Cluster AWS EKS/i)).toBeVisible();

    // Unauthorized admin access redirects to /admin/login
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);

    // Replay Experience from /about
    await page.goto("/about");
    await page.getByTestId("replay-intro-btn").click();
    await expect(page.getByTestId("cinematic-intro")).toBeVisible();
  });
});

