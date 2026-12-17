import {
  expect,
  test,
  type BrowserContext,
  type Locator,
  type Page,
  type Route,
} from "@playwright/test"

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, x-api-key",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
}

export const JSON_HEADERS = {
  ...CORS_HEADERS,
  "Content-Type": "application/json",
}

export interface ApiSupport {
  url: string
  text: string
  sponsored_by: string
}

export interface ApiMetaCta {
  label: string
  url: string
}

export interface PersistedApiMeta {
  powered_by: string
  docs_url: string
  upgrade_url: string
  example_url: string
  variant: string
  message: string
  cta: ApiMetaCta
  context: string
  persisted: boolean
  persistence: string
}

export interface RawUser {
  id: number
  email: string
  first_name: string
  last_name: string
  avatar: string
}

export interface RawUsersListResponse {
  page: number
  per_page: number
  total: number
  total_pages: number
  data: RawUser[]
  support: ApiSupport
  _meta: PersistedApiMeta
}

export interface RegistrationPayload {
  first_name: string
  last_name: string
  email: string
  password: string
}

export interface RegistrationResponse {
  id: number
  token: string
  support: ApiSupport
  _meta: PersistedApiMeta
}

export interface UserFormValues {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export interface EditUserPayload {
  name: string
  email: string
}

export interface InvalidFieldCase {
  title: string
  overrides: Partial<UserFormValues>
  expectedError: string
}

export interface InvalidNameCase {
  title: string
  name: string
}

export interface RecordedUsersRequest {
  method: string
  pathname: string
  search: string
  hasBody: boolean
  body?: EditUserPayload
}

export interface UsersApiMockOptions {
  getList: (callNumber: number) => RawUsersListResponse
  onPut?: (route: Route) => Promise<void>
  onDelete?: (route: Route) => Promise<void>
}

export interface RecordedRegistrationRequest {
  method: string
  pathname: string
  body: RegistrationPayload
}

export const USER_FORM_FIELD_LABELS = {
  name: "Full Name",
  email: "Email",
  password: "Password",
  confirmPassword: "Confirm Password",
} as const

export const REQUIRED_FIELD_ERRORS = {
  name: "Full name is required.",
  email: "Email is required.",
  password: "Password is required.",
  confirmPassword: "Confirm password is required.",
} as const

export const FULL_NAME_FORMAT_ERROR =
  "Enter a first name and at least one surname, each at least 2 characters."
export const EMAIL_FORMAT_ERROR = "Enter a valid email address."
export const PASSWORD_LENGTH_ERROR = "Password must be at least 8 characters."
export const PASSWORD_MISMATCH_ERROR = "Passwords do not match."
export const REQUEST_FAILED_400_ERROR = "Request failed with status 400"

export const VALIDATION_ERRORS = [
  REQUIRED_FIELD_ERRORS.name,
  REQUIRED_FIELD_ERRORS.email,
  REQUIRED_FIELD_ERRORS.password,
  REQUIRED_FIELD_ERRORS.confirmPassword,
  FULL_NAME_FORMAT_ERROR,
  EMAIL_FORMAT_ERROR,
  PASSWORD_LENGTH_ERROR,
  PASSWORD_MISMATCH_ERROR,
] as const

export const INVALID_NAME_CASES: InvalidNameCase[] = [
  {
    title: "rejects a single-part full name without submitting",
    name: "John",
  },
  {
    title: "rejects a full name with a short part without submitting",
    name: "John S",
  },
]

export const INVALID_FIELD_CASES: InvalidFieldCase[] = [
  ...INVALID_NAME_CASES.map(({ title, name }) => ({
    title,
    overrides: { name },
    expectedError: FULL_NAME_FORMAT_ERROR,
  })),
  {
    title: "rejects a malformed email address without submitting",
    overrides: { email: "not-an-email" },
    expectedError: EMAIL_FORMAT_ERROR,
  },
  {
    title:
      "rejects a password shorter than eight characters without submitting",
    overrides: { password: "1234567", confirmPassword: "1234567" },
    expectedError: PASSWORD_LENGTH_ERROR,
  },
  {
    title: "rejects a mismatched password confirmation without submitting",
    overrides: { confirmPassword: "12345679" },
    expectedError: PASSWORD_MISMATCH_ERROR,
  },
]

export const VALID_USER_FORM: UserFormValues = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  password: "12345678",
  confirmPassword: "12345678",
}

export const EXPECTED_REGISTRATION_PAYLOAD: RegistrationPayload = {
  first_name: "Ada",
  last_name: "Lovelace",
  email: "ada@example.com",
  password: "12345678",
}

export const SUPPORT: ApiSupport = {
  url: "https://example.test/support",
  text: "Test support",
  sponsored_by: "Test sponsor",
}

export const META: PersistedApiMeta = {
  powered_by: "Test",
  docs_url: "https://example.test/docs",
  upgrade_url: "https://example.test/upgrade",
  example_url: "https://example.test/example",
  variant: "test",
  message: "Test response",
  cta: { label: "Docs", url: "https://example.test/docs" },
  context: "test",
  persisted: false,
  persistence: "test",
}

export const SUCCESSFUL_REGISTRATION_RESPONSE: RegistrationResponse = {
  id: 4242,
  token: "test-access-token",
  support: SUPPORT,
  _meta: META,
}

export const INITIAL_USERS_RESPONSE: RawUsersListResponse = {
  page: 1,
  per_page: 2,
  total: 2,
  total_pages: 1,
  data: [
    {
      id: 7,
      email: "george.edwards@reqres.in",
      first_name: "George",
      last_name: "Edwards",
      avatar: "",
    },
    {
      id: 12,
      email: "janet.weaver@reqres.in",
      first_name: "Janet",
      last_name: "Weaver",
      avatar: "",
    },
  ],
  support: SUPPORT,
  _meta: META,
}

export async function fulfillPreflight(route: Route) {
  if (route.request().method() !== "OPTIONS") return false

  await route.fulfill({ status: 204, headers: CORS_HEADERS })
  return true
}

export async function fulfillJson(route: Route, status: number, body: unknown) {
  await route.fulfill({
    status,
    headers: JSON_HEADERS,
    body: JSON.stringify(body),
  })
}

export async function fulfillNoContent(route: Route) {
  await route.fulfill({ status: 204, headers: CORS_HEADERS })
}

export async function waitForInputHydration(
  page: Page,
  selector = 'input[name="email"]'
) {
  // `networkidle` can resolve before React hydration finishes (observed in
  // WebKit), which resets values typed into the controlled inputs. Wait until
  // React has attached to the target input before interacting with the form.
  await page.waitForFunction((targetSelector: string) => {
    const input = document.querySelector(targetSelector)
    return (
      input != null &&
      Object.getOwnPropertyNames(input).some((key) =>
        key.startsWith("__reactProps")
      )
    )
  }, selector)
}

export async function gotoHydratedForm(page: Page, path: string) {
  await page.goto(path)
  await page.waitForLoadState("networkidle")
  await waitForInputHydration(page)
}

export async function fillUserForm(
  scope: Page | Locator,
  values: UserFormValues
) {
  await scope
    .getByLabel(USER_FORM_FIELD_LABELS.name, { exact: true })
    .fill(values.name)
  await scope
    .getByLabel(USER_FORM_FIELD_LABELS.email, { exact: true })
    .fill(values.email)
  await scope
    .getByLabel(USER_FORM_FIELD_LABELS.password, { exact: true })
    .fill(values.password)
  await scope
    .getByLabel(USER_FORM_FIELD_LABELS.confirmPassword, { exact: true })
    .fill(values.confirmPassword)
}

export function expectPathname(page: Page, pathname: string) {
  expect(new URL(page.url()).pathname).toBe(pathname)
}

export function recordUsersRequest(route: Route): RecordedUsersRequest {
  const request = route.request()
  const url = new URL(request.url())
  const record: RecordedUsersRequest = {
    method: request.method(),
    pathname: url.pathname,
    search: url.search,
    hasBody: request.postData() !== null,
  }

  if (request.method() === "PUT") {
    record.body = request.postDataJSON() as EditUserPayload
  }

  return record
}

export async function mockUsersApi(page: Page, options: UsersApiMockOptions) {
  const requests: RecordedUsersRequest[] = []
  let listCallCount = 0

  await page.route("**/api/users**", async (route) => {
    if (await fulfillPreflight(route)) return

    const request = route.request()
    const url = new URL(request.url())
    const method = request.method()

    if (
      method === "GET" &&
      url.pathname === "/api/users" &&
      url.searchParams.get("page") === "1"
    ) {
      requests.push(recordUsersRequest(route))
      listCallCount += 1
      await fulfillJson(route, 200, options.getList(listCallCount))
      return
    }

    if (method === "PUT" && url.pathname === "/api/users/7" && options.onPut) {
      requests.push(recordUsersRequest(route))
      await options.onPut(route)
      return
    }

    if (
      method === "DELETE" &&
      url.pathname === "/api/users/7" &&
      options.onDelete
    ) {
      requests.push(recordUsersRequest(route))
      await options.onDelete(route)
      return
    }

    // Record and abort unexpected users API calls so they cannot reach the
    // configured real service.
    requests.push(recordUsersRequest(route))
    await route.abort()
  })

  return requests
}

export function recordRegistrationRequest(
  route: Route
): RecordedRegistrationRequest {
  const request = route.request()
  const url = new URL(request.url())

  return {
    method: request.method(),
    pathname: url.pathname,
    body: request.postDataJSON() as RegistrationPayload,
  }
}

export async function mockRegistrationApi(
  page: Page,
  onRequest: (route: Route) => Promise<void>
) {
  const requests: RecordedRegistrationRequest[] = []

  await page.route("**/api/register", async (route) => {
    if (await fulfillPreflight(route)) return

    requests.push(recordRegistrationRequest(route))
    await onRequest(route)
  })

  return requests
}

export function guardRegistrationRequests(page: Page) {
  return mockRegistrationApi(page, async (route) => {
    await route.abort()
  })
}

export function expectSingleRegistrationRequest(
  requests: RecordedRegistrationRequest[]
) {
  const [request] = requests

  expect(requests).toHaveLength(1)
  expect(request).toBeDefined()
  expect(request?.method).toBe("POST")
  expect(request?.pathname).toBe("/api/register")
  expect(request?.body).toEqual(EXPECTED_REGISTRATION_PAYLOAD)
  expect(request?.body).not.toHaveProperty("confirmPassword")
  expect(request?.body).not.toHaveProperty("confirm_password")
}

export async function seedAdminSession(context: BrowserContext) {
  const baseURL = test.info().project.use.baseURL ?? "http://localhost:3000"
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)
  const session = {
    expiration_date: expiresAt.toUTCString(),
    token: "test-access-token",
    name: "Test Admin",
    role: "admin",
  }

  await context.addCookies([
    {
      name: "_back-office-access",
      value: encodeURIComponent(JSON.stringify(session)),
      url: baseURL,
      expires: Math.floor(expiresAt.getTime() / 1000),
    },
  ])
}

export async function openUsersList(page: Page, context: BrowserContext) {
  await seedAdminSession(context)
  await page.goto("/dashboard/users")
  await expect(page).toHaveURL(/\/dashboard\/users$/)
  await expect(page.getByRole("row", { name: /George Edwards/ })).toBeVisible()
  await expect(page.getByRole("row", { name: /Janet Weaver/ })).toBeVisible()
}
