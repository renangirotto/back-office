import { expect, test, type Page } from "@playwright/test"

import {
  EMAIL_FORMAT_ERROR,
  FULL_NAME_FORMAT_ERROR,
  INITIAL_USERS_RESPONSE,
  INVALID_NAME_CASES,
  META,
  REQUIRED_FIELD_ERRORS,
  REQUEST_FAILED_400_ERROR,
  SUPPORT,
  USER_FORM_FIELD_LABELS,
  expectPathname,
  fulfillJson,
  fulfillNoContent,
  mockUsersApi,
  openUsersList,
  type RawUsersListResponse,
} from "./shared"

const REFRESHED_USERS_RESPONSE: RawUsersListResponse = {
  page: 1,
  per_page: 2,
  total: 2,
  total_pages: 1,
  data: [
    {
      ...INITIAL_USERS_RESPONSE.data[0],
      email: "george.updated@example.com",
      last_name: "Updated",
    },
    INITIAL_USERS_RESPONSE.data[1],
  ],
  support: SUPPORT,
  _meta: META,
}

async function openEditUserDrawer(page: Page) {
  const firstRow = page.getByRole("row", { name: /George Edwards/ })
  await firstRow.getByRole("button", { name: "Edit user" }).click()

  const drawer = page.getByRole("dialog", {
    name: "Edit User George Edwards",
    exact: true,
  })
  await expect(drawer).toBeVisible()
  await expect(drawer.getByLabel(USER_FORM_FIELD_LABELS.name)).toHaveValue(
    "George Edwards"
  )
  await expect(drawer.getByLabel(USER_FORM_FIELD_LABELS.email)).toHaveValue(
    "george.edwards@reqres.in"
  )

  return drawer
}

test.describe("edit user", () => {
  test("opens the edit user drawer from the first users row", async ({
    page,
    context,
  }) => {
    const requests = await mockUsersApi(page, {
      getList: () => INITIAL_USERS_RESPONSE,
      onPut: async (route) => {
        await route.abort()
      },
    })

    await openUsersList(page, context)
    const drawer = await openEditUserDrawer(page)

    await expect(
      drawer.getByRole("button", { name: "Update", exact: true })
    ).toBeVisible()
    await expect(
      drawer.getByText(REQUIRED_FIELD_ERRORS.name, { exact: true })
    ).toHaveCount(0)
    await expect(
      drawer.getByText(REQUIRED_FIELD_ERRORS.email, { exact: true })
    ).toHaveCount(0)
    await expect(
      drawer.getByText(EMAIL_FORMAT_ERROR, { exact: true })
    ).toHaveCount(0)
    await expect(
      drawer.getByText(FULL_NAME_FORMAT_ERROR, { exact: true })
    ).toHaveCount(0)
    expect(requests).toHaveLength(1)
    expect(requests[0]).toMatchObject({
      method: "GET",
      pathname: "/api/users",
      search: "?page=1",
    })
  })

  test("shows required errors when submitting empty fields", async ({
    page,
    context,
  }) => {
    const requests = await mockUsersApi(page, {
      getList: () => INITIAL_USERS_RESPONSE,
      onPut: async (route) => {
        await route.abort()
      },
    })

    await openUsersList(page, context)
    const drawer = await openEditUserDrawer(page)
    await drawer.getByLabel(USER_FORM_FIELD_LABELS.name).fill("")
    await drawer.getByLabel(USER_FORM_FIELD_LABELS.email).fill("")
    await drawer.getByRole("button", { name: "Update", exact: true }).click()

    await expect(
      drawer.getByText(REQUIRED_FIELD_ERRORS.name, { exact: true })
    ).toBeVisible()
    await expect(
      drawer.getByText(REQUIRED_FIELD_ERRORS.email, { exact: true })
    ).toBeVisible()
    await expect(drawer).toBeVisible()
    expect(requests.filter((request) => request.method === "PUT")).toHaveLength(
      0
    )
  })

  test.describe("full name validation", () => {
    for (const fieldCase of INVALID_NAME_CASES) {
      test(fieldCase.title, async ({ page, context }) => {
        const requests = await mockUsersApi(page, {
          getList: () => INITIAL_USERS_RESPONSE,
          onPut: async (route) => {
            await route.abort()
          },
        })

        await openUsersList(page, context)
        const drawer = await openEditUserDrawer(page)
        await drawer
          .getByLabel(USER_FORM_FIELD_LABELS.name)
          .fill(fieldCase.name)
        await drawer
          .getByRole("button", { name: "Update", exact: true })
          .click()

        await expect(
          drawer.getByText(FULL_NAME_FORMAT_ERROR, { exact: true })
        ).toBeVisible()
        await expect(drawer).toBeVisible()
        expect(
          requests.filter((request) => request.method === "PUT")
        ).toHaveLength(0)
      })
    }
  })

  test("rejects a malformed email address without submitting", async ({
    page,
    context,
  }) => {
    const requests = await mockUsersApi(page, {
      getList: () => INITIAL_USERS_RESPONSE,
      onPut: async (route) => {
        await route.abort()
      },
    })

    await openUsersList(page, context)
    const drawer = await openEditUserDrawer(page)
    await drawer.getByLabel(USER_FORM_FIELD_LABELS.email).fill("not-an-email")
    await drawer.getByRole("button", { name: "Update", exact: true }).click()

    await expect(
      drawer.getByText(EMAIL_FORMAT_ERROR, { exact: true })
    ).toBeVisible()
    await expect(drawer).toBeVisible()
    expect(requests.filter((request) => request.method === "PUT")).toHaveLength(
      0
    )
  })

  test("shows an error toast and preserves the form when update fails", async ({
    page,
    context,
  }) => {
    const requests = await mockUsersApi(page, {
      getList: () => INITIAL_USERS_RESPONSE,
      onPut: (route) => fulfillJson(route, 400, { error: "Missing fields" }),
    })

    await openUsersList(page, context)
    const drawer = await openEditUserDrawer(page)
    const nameInput = drawer.getByLabel(USER_FORM_FIELD_LABELS.name)
    const emailInput = drawer.getByLabel(USER_FORM_FIELD_LABELS.email)
    await nameInput.fill("George Updated")
    await emailInput.fill("george.updated@example.com")
    await drawer.getByRole("button", { name: "Update", exact: true }).click()

    await expect(page.getByText("Update failed", { exact: true })).toBeVisible()
    await expect(
      page.getByText(REQUEST_FAILED_400_ERROR, { exact: true })
    ).toBeVisible()
    await expect(page.getByText("User updated", { exact: true })).toHaveCount(0)
    await expect(drawer).toBeVisible()
    await expect(nameInput).toHaveValue("George Updated")
    await expect(emailInput).toHaveValue("george.updated@example.com")
    expectPathname(page, "/dashboard/users")

    const getRequests = requests.filter((request) => request.method === "GET")
    const putRequests = requests.filter((request) => request.method === "PUT")
    expect(getRequests).toHaveLength(1)
    expect(putRequests).toHaveLength(1)
    expect(putRequests[0]).toMatchObject({
      method: "PUT",
      pathname: "/api/users/7",
      body: { name: "George Updated", email: "george.updated@example.com" },
    })
    expect(putRequests[0]?.body).not.toHaveProperty("id")
  })

  test("closes the drawer and refreshes the users list after a successful update", async ({
    page,
    context,
  }) => {
    const requests = await mockUsersApi(page, {
      getList: (callNumber) =>
        callNumber === 1 ? INITIAL_USERS_RESPONSE : REFRESHED_USERS_RESPONSE,
      onPut: fulfillNoContent,
    })

    await openUsersList(page, context)
    const drawer = await openEditUserDrawer(page)
    await drawer.getByLabel(USER_FORM_FIELD_LABELS.name).fill("George Updated")
    await drawer
      .getByLabel(USER_FORM_FIELD_LABELS.email)
      .fill("george.updated@example.com")
    await drawer.getByRole("button", { name: "Update", exact: true }).click()

    await expect(page.getByText("User updated", { exact: true })).toBeVisible()
    await expect(
      page.getByText("The user was updated successfully.", { exact: true })
    ).toBeVisible()
    await expect(drawer).toBeHidden()

    const refreshedRow = page.getByRole("row", { name: /George Updated/ })
    await expect(refreshedRow).toBeVisible()
    await expect(
      refreshedRow.getByText("george.updated@example.com", { exact: true })
    ).toBeVisible()
    await expect(page.getByRole("row", { name: /George Edwards/ })).toHaveCount(
      0
    )
    expectPathname(page, "/dashboard/users")

    await expect.poll(() => requests.length).toBe(3)
    expect(requests).toHaveLength(3)
    expect(requests[0]).toMatchObject({
      method: "GET",
      pathname: "/api/users",
      search: "?page=1",
    })
    expect(requests[1]).toMatchObject({
      method: "PUT",
      pathname: "/api/users/7",
      body: { name: "George Updated", email: "george.updated@example.com" },
    })
    expect(requests[1]?.body).not.toHaveProperty("id")
    expect(requests[2]).toMatchObject({
      method: "GET",
      pathname: "/api/users",
      search: "?page=1",
    })
  })
})
