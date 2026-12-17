import { expect, test, type Page, type Route } from "@playwright/test"

import {
  EMAIL_FORMAT_ERROR,
  META,
  REQUIRED_FIELD_ERRORS,
  REQUEST_FAILED_400_ERROR,
  SUPPORT,
  expectPathname,
  fulfillJson,
  fulfillPreflight,
  gotoHydratedForm,
  mockUsersApi,
  type RawUsersListResponse,
} from "./shared"

const ADMIN_EMAIL = "eve.holt@reqres.in"
const ADMIN_PASSWORD = "cityslicka"

const DASHBOARD_USERS_RESPONSE: RawUsersListResponse = {
  page: 1,
  per_page: 1,
  total: 1,
  total_pages: 1,
  data: [
    {
      id: 1,
      email: "test.user@example.com",
      first_name: "Test",
      last_name: "User",
      avatar: "",
    },
  ],
  support: SUPPORT,
  _meta: META,
}

async function openLoginPage(page: Page) {
  await gotoHydratedForm(page, "/login")
}

async function mockLoginApi(
  page: Page,
  onRequest: (route: Route) => Promise<void>
) {
  const loginRequests: string[] = []

  await page.route("**/api/login", async (route) => {
    if (await fulfillPreflight(route)) return

    loginRequests.push(route.request().url())
    await onRequest(route)
  })

  return loginRequests
}

test.describe("login", () => {
  test("shows required errors when submitting empty fields", async ({
    page,
  }) => {
    const loginRequests = await mockLoginApi(page, async (route) => {
      await route.abort()
    })

    await openLoginPage(page)
    await page.getByRole("button", { name: "Login" }).click()

    await expect(page.getByText(REQUIRED_FIELD_ERRORS.email)).toBeVisible()
    await expect(page.getByText(REQUIRED_FIELD_ERRORS.password)).toBeVisible()
    expect(loginRequests).toHaveLength(0)
  })

  test("shows an email error for an invalid email address", async ({
    page,
  }) => {
    const loginRequests = await mockLoginApi(page, async (route) => {
      await route.abort()
    })

    await openLoginPage(page)
    await expect(page.locator("form")).toHaveAttribute("novalidate", "")
    await page.getByLabel("Email").fill("not-an-email")
    await page.getByLabel("Password").fill(ADMIN_PASSWORD)
    await page.getByRole("button", { name: "Login" }).click()

    await expect(page.getByText(EMAIL_FORMAT_ERROR)).toBeVisible()
    expect(loginRequests).toHaveLength(0)
  })

  test("shows a toast when the login API rejects the credentials", async ({
    page,
  }) => {
    const loginRequests = await mockLoginApi(page, (route) =>
      fulfillJson(route, 400, { error: "Missing password" })
    )

    await openLoginPage(page)
    await page.getByLabel("Email").fill(ADMIN_EMAIL)
    await page.getByLabel("Password").fill(ADMIN_PASSWORD)
    await page.getByRole("button", { name: "Login" }).click()

    await expect(page.getByText("Login failed", { exact: true })).toBeVisible()
    await expect(
      page.getByText(REQUEST_FAILED_400_ERROR, { exact: true })
    ).toBeVisible()
    expect(loginRequests).toHaveLength(1)
    expectPathname(page, "/login")
  })

  test("redirects to the users dashboard after a successful admin login", async ({
    page,
  }) => {
    const loginRequests = await mockLoginApi(page, (route) =>
      fulfillJson(route, 200, { token: "test-access-token" })
    )
    const usersRequests = await mockUsersApi(page, {
      getList: () => DASHBOARD_USERS_RESPONSE,
    })

    await openLoginPage(page)
    await page.getByLabel("Email").fill(ADMIN_EMAIL)
    await page.getByLabel("Password").fill(ADMIN_PASSWORD)
    await page.getByRole("button", { name: "Login" }).click()

    await expect(page).toHaveURL(/\/dashboard\/users$/)
    await expect(page.getByText("Test User", { exact: true })).toBeVisible()
    expect(loginRequests).toHaveLength(1)
    await expect.poll(() => usersRequests.length).toBe(1)
    expect(usersRequests).toHaveLength(1)
    expect(usersRequests[0]).toMatchObject({
      method: "GET",
      pathname: "/api/users",
      search: "?page=1",
    })
  })
})
