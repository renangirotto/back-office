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

Developed Skills:
- [tanstack-form](https://github.com/renangirotto/back-office/tree/main/.agents/skills/tanstack-form), a blueprint guide to use `tanstack-form` with Shadcn UI
- [service-add](https://github.com/renangirotto/back-office/blob/main/.agents/skills/service-add/SKILL.md), a blueprint guide to create services by the same base pattern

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

- [ ] Switch theme button on the pages

### Testing

- [ ] Test cases
