import { expect, test, type Page } from "@playwright/test"

import {
  INVALID_FIELD_CASES,
  REQUIRED_FIELD_ERRORS,
  REQUEST_FAILED_400_ERROR,
  SUCCESSFUL_REGISTRATION_RESPONSE,
  VALID_USER_FORM,
  expectPathname,
  expectSingleRegistrationRequest,
  fillUserForm,
  fulfillJson,
  gotoHydratedForm,
  guardRegistrationRequests,
  mockRegistrationApi,
} from "./shared"

async function openSignupPage(page: Page) {
  await gotoHydratedForm(page, "/signup")
}

test.describe("signup", () => {
  test("shows required errors when submitting empty fields", async ({
    page,
  }) => {
    const registrationRequests = await guardRegistrationRequests(page)

    await openSignupPage(page)
    await page.getByRole("button", { name: "Create Account" }).click()

    await expect(
      page.getByText(REQUIRED_FIELD_ERRORS.name, { exact: true })
    ).toBeVisible()
    await expect(
      page.getByText(REQUIRED_FIELD_ERRORS.email, { exact: true })
    ).toBeVisible()
    await expect(
      page.getByText(REQUIRED_FIELD_ERRORS.password, { exact: true })
    ).toBeVisible()
    await expect(
      page.getByText(REQUIRED_FIELD_ERRORS.confirmPassword, { exact: true })
    ).toBeVisible()
    expect(registrationRequests).toHaveLength(0)
  })

  test.describe("field validation", () => {
    for (const fieldCase of INVALID_FIELD_CASES) {
      test(fieldCase.title, async ({ page }) => {
        const registrationRequests = await guardRegistrationRequests(page)

        await openSignupPage(page)
        await fillUserForm(page, {
          ...VALID_USER_FORM,
          ...fieldCase.overrides,
        })
        await page.getByRole("button", { name: "Create Account" }).click()

        await expect(
          page.getByText(fieldCase.expectedError, { exact: true })
        ).toBeVisible()
        expect(registrationRequests).toHaveLength(0)
      })
    }
  })

  test("shows an error toast when registration fails", async ({ page }) => {
    const registrationRequests = await mockRegistrationApi(page, (route) =>
      fulfillJson(route, 400, { error: "Missing password" })
    )

    await openSignupPage(page)
    await fillUserForm(page, VALID_USER_FORM)
    await page.getByRole("button", { name: "Create Account" }).click()

    await expect(
      page.getByText("Registration failed", { exact: true })
    ).toBeVisible()
    await expect(
      page.getByText(REQUEST_FAILED_400_ERROR, { exact: true })
    ).toBeVisible()
    expectPathname(page, "/signup")
    expectSingleRegistrationRequest(registrationRequests)
  })

  test("redirects home after a successful registration", async ({ page }) => {
    const registrationRequests = await mockRegistrationApi(page, (route) =>
      fulfillJson(route, 200, SUCCESSFUL_REGISTRATION_RESPONSE)
    )

    await openSignupPage(page)
    await fillUserForm(page, VALID_USER_FORM)
    await page.getByRole("button", { name: "Create Account" }).click()

    await expect.poll(() => new URL(page.url()).pathname).toBe("/home")
    await expect(
      page.getByRole("heading", { name: "Hello, Ada." })
    ).toBeVisible()
    await expect(
      page.getByText("This is a member access role.", { exact: true })
    ).toBeVisible()
    expectSingleRegistrationRequest(registrationRequests)
  })

  test("navigates to login from the Sign in link", async ({ page }) => {
    const registrationRequests = await guardRegistrationRequests(page)

    await openSignupPage(page)
    await page.getByRole("link", { name: "Sign in", exact: true }).click()

    await expect.poll(() => new URL(page.url()).pathname).toBe("/login")
    await expect(
      page.getByText("Login to your account", { exact: true })
    ).toBeVisible()
    expect(registrationRequests).toHaveLength(0)
  })
})
