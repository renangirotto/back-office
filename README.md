# Back-office User Management System

Project to test a back-office aplication with a set of tasks to be done on it development.

## Running the aplication

Install the dev dependencies.

```bash
npm install
```

Run the local dev env

```bash
npm run dev
```

To test building

```bash
npm run build
```

## Testing login/register

To test the login form use the following credentials from reqres:

```ts
email: "eve.holt@reqres.in"
password: "cityslicka"
```

To test the register you need to use the following email:


```ts
email: "eve.holt@reqres.in"
```

## Stack

Required:

- Typescript 5+
- Next.js 15+
- Playwright 1.50+

Developer's choice:

- [Shadcn](https://ui.shadcn.com/)
- [Tanstack form](https://tanstack.com/form/latest)
- [Tanstack query](https://tanstack.com/query/latest)
- [Zod](https://zod.dev/)
- [Tailwind](https://tailwindcss.com/)
- [ESLint](https://eslint.org/)
- [Prettier](https://prettier.io/)

## AI Tooling

AI Models used during the development:

- [DeepSeek V4 Pro](https://deepseekv4pro.com/), for planning and exploration
- [DeepSeek V4 Flash 1214](https://www.deepseek.com/en/news/deepseek-v4-1-flash/), for task execution

Frameworks:

- [OpenSpec](https://openspec.dev/)

Developed Skills for this project:

- [tanstack-form](https://github.com/renangirotto/back-office/tree/main/.agents/skills/tanstack-form), a blueprint guide to use `tanstack-form` with Shadcn UI
- [service-add](https://github.com/renangirotto/back-office/blob/main/.agents/skills/service-add/SKILL.md), a blueprint guide to create services by the same base pattern
- [playwright-e2e](https://github.com/renangirotto/back-office/tree/main/.agents/skills/playwright-e2e), a support skill to build e2e tests

## Application tasks

### Sign-up/Sign-in Page

- [x] Development of Login page
  - [x] Users with active sections should be redirect to a welcome page with his first_name. If user is an admin, to the users list dashboard.
  - [x] Integration with Login API and routing
- [x] Development of SignUp page
  - [x] Confirm password handler with verification field
  - [x] Integration with Register API and routing

### User Management Dashboard

- [x] Users list page with paginated data with 6 max users per page
  - [x] Integration with List users API
- [x] User management with edit/delete
  - [x] Integration with Delete user API
  - [x] Integration with Edit user API
- [x] Button to add new users as an Admin
  - [x] Form and integration with Register API

### Themes Customization

- [x] Switch theme button on the pages

## E2E Tests

| Feature     | Spec file                 | Coverage                                                                                                                                    |
| ----------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Login       | `e2e/login.spec.ts`       | Required fields, malformed email, API error toast, and admin redirect to the users dashboard                                                |
| Signup      | `e2e/signup.spec.ts`      | Required fields, field validation, API error toast, successful registration redirect, and sign-in navigation                                |
| New user    | `e2e/new-user.spec.ts`    | Drawer opening, required fields, field validation, creation error with form preserved, and successful creation with list refresh            |
| Edit user   | `e2e/edit-user.spec.ts`   | Drawer opening with user data, required fields, field validation, update error with form preserved, and successful update with list refresh |
| Delete user | `e2e/delete-user.spec.ts` | Dialog opening, cancel flow, successful deletion with list refresh, and error handling with dialog kept open                                |

### Environment setup

Machine prerequisites beyond the project dependencies:

- Node.js 20.9+ and `pnpm` (the Playwright `webServer` config runs `pnpm dev` to serve the app on `http://localhost:3000`; an existing local server is reused).
- Playwright browser binaries, installed once per machine:

```bash
npx playwright install
```

On Linux, install the browser system dependencies as well:

```bash
npx playwright install --with-deps
```

Ensure the project-root `.env` file contains the required public variables:

```env
NEXT_PUBLIC_API_BASE_URL=https://reqres.in
NEXT_PUBLIC_ACCESS_COOKIE_NAME=_back-office-access
NEXT_PUBLIC_API_KEY=<api-key>
```

API calls are mocked in the specs; these values are still needed by the app for auth cookie handling and the Next.js build/runtime.

### Running the tests

```bash
# Run all E2E tests across configured browsers
npx playwright test

# Open all E2E tests in Playwright UI mode
npx playwright test --ui
```
