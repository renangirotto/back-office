import { expect, test, type Page } from "@playwright/test"

import {
  INITIAL_USERS_RESPONSE,
  META,
  REQUEST_FAILED_400_ERROR,
  SUPPORT,
  expectPathname,
  fulfillJson,
  fulfillNoContent,
  mockUsersApi,
  openUsersList,
  type RawUsersListResponse,
} from "./shared"

const REFRESHED_USERS_RESPONSE: RawUsersListResponse = {
  page: 1,
  per_page: 1,
  total: 1,
  total_pages: 1,
  data: [INITIAL_USERS_RESPONSE.data[1]],
  support: SUPPORT,
  _meta: META,
}

async function openDeleteDialog(page: Page) {
  const firstRow = page.getByRole("row", { name: /George Edwards/ })
  await firstRow.getByRole("button", { name: "Delete user" }).click()

  const dialog = page.getByRole("dialog", {
    name: "Delete user",
    exact: true,
  })
  await expect(dialog).toBeVisible()
  await expect(
    dialog.getByText(
      "Are you sure you want to delete the user George Edwards?",
      {
        exact: true,
      }
    )
  ).toBeVisible()

  return dialog
}

test.describe("delete user", () => {
  test("opens the delete confirmation dialog from the first users row", async ({
    page,
    context,
  }) => {
    const requests = await mockUsersApi(page, {
      getList: () => INITIAL_USERS_RESPONSE,
      onDelete: async (route) => {
        await route.abort()
      },
    })

    await openUsersList(page, context)
    const dialog = await openDeleteDialog(page)

    await expect(dialog.getByText("Delete user", { exact: true })).toBeVisible()
    await expect(
      dialog.getByText(
        "Are you sure you want to delete the user George Edwards?",
        { exact: true }
      )
    ).toBeVisible()
    await expect(
      dialog.getByRole("button", { name: "Cancel", exact: true })
    ).toBeVisible()
    await expect(
      dialog.getByRole("button", { name: "Yes, Delete", exact: true })
    ).toBeVisible()

    expect(
      requests.filter((request) => request.method === "DELETE")
    ).toHaveLength(0)
    expect(requests).toHaveLength(1)
    expect(requests[0]).toMatchObject({
      method: "GET",
      pathname: "/api/users",
      search: "?page=1",
    })
  })

  test("closes the dialog without deleting when cancel is activated", async ({
    page,
    context,
  }) => {
    const requests = await mockUsersApi(page, {
      getList: () => INITIAL_USERS_RESPONSE,
      onDelete: async (route) => {
        await route.abort()
      },
    })

    await openUsersList(page, context)
    const dialog = await openDeleteDialog(page)
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click()

    await expect(dialog).toBeHidden()
    await expect(page.getByText("User deleted", { exact: true })).toHaveCount(0)
    await expect(page.getByText("Delete failed", { exact: true })).toHaveCount(
      0
    )
    await expect(
      page.getByRole("row", { name: /George Edwards/ })
    ).toBeVisible()
    await expect(page.getByRole("row", { name: /Janet Weaver/ })).toBeVisible()
    expectPathname(page, "/dashboard/users")

    expect(
      requests.filter((request) => request.method === "DELETE")
    ).toHaveLength(0)
    expect(requests).toHaveLength(1)
  })

  test("closes the dialog, shows a success toast, and refreshes the users list after a successful delete", async ({
    page,
    context,
  }) => {
    const requests = await mockUsersApi(page, {
      getList: (callNumber) =>
        callNumber === 1 ? INITIAL_USERS_RESPONSE : REFRESHED_USERS_RESPONSE,
      onDelete: fulfillNoContent,
    })

    await openUsersList(page, context)
    const dialog = await openDeleteDialog(page)
    await dialog
      .getByRole("button", { name: "Yes, Delete", exact: true })
      .click()

    await expect(dialog).toBeHidden()
    await expect(page.getByText("User deleted", { exact: true })).toBeVisible()
    await expect(
      page.getByText("The user was deleted successfully.", { exact: true })
    ).toBeVisible()
    await expect(page.getByRole("row", { name: /George Edwards/ })).toHaveCount(
      0
    )
    await expect(page.getByRole("row", { name: /Janet Weaver/ })).toBeVisible()
    expectPathname(page, "/dashboard/users")

    await expect.poll(() => requests.length).toBe(3)
    expect(requests).toHaveLength(3)
    expect(requests[0]).toMatchObject({
      method: "GET",
      pathname: "/api/users",
      search: "?page=1",
    })
    expect(requests[1]).toMatchObject({
      method: "DELETE",
      pathname: "/api/users/7",
      hasBody: false,
    })
    expect(requests[2]).toMatchObject({
      method: "GET",
      pathname: "/api/users",
      search: "?page=1",
    })
  })

  test("shows an error toast and keeps the dialog open after a bad request", async ({
    page,
    context,
  }) => {
    const requests = await mockUsersApi(page, {
      getList: () => INITIAL_USERS_RESPONSE,
      onDelete: (route) => fulfillJson(route, 400, { error: "Bad request" }),
    })

    await openUsersList(page, context)
    const dialog = await openDeleteDialog(page)
    await dialog
      .getByRole("button", { name: "Yes, Delete", exact: true })
      .click()

    await expect(page.getByText("Delete failed", { exact: true })).toBeVisible()
    await expect(
      page.getByText(REQUEST_FAILED_400_ERROR, { exact: true })
    ).toBeVisible()
    await expect(page.getByText("User deleted", { exact: true })).toHaveCount(0)
    await expect(dialog).toBeVisible()
    await expect(
      dialog.getByText(
        "Are you sure you want to delete the user George Edwards?",
        { exact: true }
      )
    ).toBeVisible()
    expectPathname(page, "/dashboard/users")

    await expect.poll(() => requests.length).toBe(2)
    expect(requests).toHaveLength(2)
    expect(requests.filter((request) => request.method === "GET")).toHaveLength(
      1
    )
    const deleteRequests = requests.filter(
      (request) => request.method === "DELETE"
    )
    expect(deleteRequests).toHaveLength(1)
    expect(deleteRequests[0]).toMatchObject({
      method: "DELETE",
      pathname: "/api/users/7",
      hasBody: false,
    })
  })
})
