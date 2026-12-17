import { expect, test, type Page } from "@playwright/test"

import {
  INVALID_FIELD_CASES,
  INITIAL_USERS_RESPONSE,
  META,
  REQUIRED_FIELD_ERRORS,
  REQUEST_FAILED_400_ERROR,
  SUCCESSFUL_REGISTRATION_RESPONSE,
  SUPPORT,
  USER_FORM_FIELD_LABELS,
  VALIDATION_ERRORS,
  VALID_USER_FORM,
  expectPathname,
  expectSingleRegistrationRequest,
  fillUserForm,
  fulfillJson,
  guardRegistrationRequests,
  mockRegistrationApi,
  mockUsersApi,
  openUsersList,
  waitForInputHydration,
  type RawUsersListResponse,
} from "./shared"

const REFRESHED_USERS_RESPONSE: RawUsersListResponse = {
  page: 1,
  per_page: 3,
  total: 3,
  total_pages: 1,
  data: [
    ...INITIAL_USERS_RESPONSE.data,
    {
      id: 99,
      email: "ada@example.com",
      first_name: "Ada",
      last_name: "Lovelace",
      avatar: "",
    },
  ],
  support: SUPPORT,
  _meta: META,
}

async function openNewUserDrawer(page: Page) {
  await page.getByRole("button", { name: "New user", exact: true }).click()

  const drawer = page.getByRole("dialog", {
    name: "Add new user",
    exact: true,
  })
  await expect(drawer).toBeVisible()
  await waitForInputHydration(page)

  return drawer
}

test.describe("new user", () => {
  test("opens the add new user drawer from the users page", async ({
    page,
    context,
  }) => {
    const usersRequests = await mockUsersApi(page, {
      getList: () => INITIAL_USERS_RESPONSE,
    })
    const registrationRequests = await guardRegistrationRequests(page)

    await openUsersList(page, context)
    await expect(
      page.getByRole("row", { name: /George Edwards/ })
    ).toBeVisible()
    await expect(page.getByRole("row", { name: /Janet Weaver/ })).toBeVisible()

    const drawer = await openNewUserDrawer(page)

    await expect(
      drawer.getByText("Add new user", { exact: true })
    ).toBeVisible()
    for (const label of Object.values(USER_FORM_FIELD_LABELS)) {
      const field = drawer.getByLabel(label, { exact: true })
      await expect(field).toBeVisible()
      await expect(field).toHaveValue("")
    }
    for (const error of VALIDATION_ERRORS) {
      await expect(drawer.getByText(error, { exact: true })).toHaveCount(0)
    }

    expect(usersRequests).toHaveLength(1)
    expect(usersRequests[0]).toMatchObject({
      method: "GET",
      pathname: "/api/users",
      search: "?page=1",
    })
    expect(registrationRequests).toHaveLength(0)
  })

  test("shows required errors when submitting empty fields", async ({
    page,
    context,
  }) => {
    const usersRequests = await mockUsersApi(page, {
      getList: () => INITIAL_USERS_RESPONSE,
    })
    const registrationRequests = await guardRegistrationRequests(page)

    await openUsersList(page, context)
    const drawer = await openNewUserDrawer(page)
    await drawer.getByRole("button", { name: "Add", exact: true }).click()

    await expect(
      drawer.getByText(REQUIRED_FIELD_ERRORS.name, { exact: true })
    ).toBeVisible()
    await expect(
      drawer.getByText(REQUIRED_FIELD_ERRORS.email, { exact: true })
    ).toBeVisible()
    await expect(
      drawer.getByText(REQUIRED_FIELD_ERRORS.password, { exact: true })
    ).toBeVisible()
    await expect(
      drawer.getByText(REQUIRED_FIELD_ERRORS.confirmPassword, { exact: true })
    ).toBeVisible()
    await expect(drawer).toBeVisible()
    expect(registrationRequests).toHaveLength(0)
    expect(usersRequests).toHaveLength(1)
  })

  test.describe("field validation", () => {
    for (const fieldCase of INVALID_FIELD_CASES) {
      test(fieldCase.title, async ({ page, context }) => {
        const usersRequests = await mockUsersApi(page, {
          getList: () => INITIAL_USERS_RESPONSE,
        })
        const registrationRequests = await guardRegistrationRequests(page)

        await openUsersList(page, context)
        const drawer = await openNewUserDrawer(page)
        await fillUserForm(drawer, {
          ...VALID_USER_FORM,
          ...fieldCase.overrides,
        })
        await drawer.getByRole("button", { name: "Add", exact: true }).click()

        await expect(
          drawer.getByText(fieldCase.expectedError, { exact: true })
        ).toBeVisible()
        await expect(drawer).toBeVisible()
        expect(registrationRequests).toHaveLength(0)
        expect(usersRequests).toHaveLength(1)
      })
    }
  })

  test("shows an error toast and preserves the form when creation fails", async ({
    page,
    context,
  }) => {
    const usersRequests = await mockUsersApi(page, {
      getList: () => INITIAL_USERS_RESPONSE,
    })
    const registrationRequests = await mockRegistrationApi(page, (route) =>
      fulfillJson(route, 400, { error: "Missing password" })
    )

    await openUsersList(page, context)
    const drawer = await openNewUserDrawer(page)
    await fillUserForm(drawer, VALID_USER_FORM)
    await drawer.getByRole("button", { name: "Add", exact: true }).click()

    await expect(
      page.getByText("User creation failed", { exact: true })
    ).toBeVisible()
    await expect(
      page.getByText(REQUEST_FAILED_400_ERROR, { exact: true })
    ).toBeVisible()
    await expect(page.getByText("User created", { exact: true })).toHaveCount(0)
    await expect(drawer).toBeVisible()
    await expect(
      drawer.getByLabel(USER_FORM_FIELD_LABELS.name, { exact: true })
    ).toHaveValue(VALID_USER_FORM.name)
    await expect(
      drawer.getByLabel(USER_FORM_FIELD_LABELS.email, { exact: true })
    ).toHaveValue(VALID_USER_FORM.email)
    await expect(
      drawer.getByLabel(USER_FORM_FIELD_LABELS.password, { exact: true })
    ).toHaveValue(VALID_USER_FORM.password)
    await expect(
      drawer.getByLabel(USER_FORM_FIELD_LABELS.confirmPassword, { exact: true })
    ).toHaveValue(VALID_USER_FORM.confirmPassword)

    const getRequests = usersRequests.filter(
      (request) => request.method === "GET"
    )
    expect(getRequests).toHaveLength(1)
    expectSingleRegistrationRequest(registrationRequests)
  })

  test("closes the drawer and refreshes the users list after a successful creation", async ({
    page,
    context,
  }) => {
    const usersRequests = await mockUsersApi(page, {
      getList: (callNumber) =>
        callNumber === 1 ? INITIAL_USERS_RESPONSE : REFRESHED_USERS_RESPONSE,
    })
    const registrationRequests = await mockRegistrationApi(page, (route) =>
      fulfillJson(route, 200, SUCCESSFUL_REGISTRATION_RESPONSE)
    )

    await openUsersList(page, context)
    const drawer = await openNewUserDrawer(page)
    await fillUserForm(drawer, VALID_USER_FORM)
    await drawer.getByRole("button", { name: "Add", exact: true }).click()

    await expect(page.getByText("User created", { exact: true })).toBeVisible()
    await expect(
      page.getByText("The user was created successfully.", { exact: true })
    ).toBeVisible()
    await expect(drawer).toBeHidden()

    const createdRow = page.getByRole("row", { name: /Ada Lovelace/ })
    await expect(createdRow).toBeVisible()
    await expect(
      createdRow.getByText("ada@example.com", { exact: true })
    ).toBeVisible()
    expectPathname(page, "/dashboard/users")

    await expect.poll(() => usersRequests.length).toBe(2)
    expect(usersRequests).toHaveLength(2)
    expect(usersRequests[0]).toMatchObject({
      method: "GET",
      pathname: "/api/users",
      search: "?page=1",
    })
    expect(usersRequests[1]).toMatchObject({
      method: "GET",
      pathname: "/api/users",
      search: "?page=1",
    })
    expectSingleRegistrationRequest(registrationRequests)
  })
})
