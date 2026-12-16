# tanstack-form Specification

## Purpose

Establish the reusable TanStack Form pattern for this app: a per-form module with a schema-driven config and a shared validation contract, applied first to the login form.

## Requirements

### Requirement: Form module layout

The system SHALL organize each TanStack Form-powered form as a module under `forms/<FormName>/` containing an `index.tsx` entry point, a `form.config.ts` configuration file, and a `hooks/useForm.ts` hook file.

#### Scenario: Login form has its own module

- **WHEN** the login form is implemented
- **THEN** it lives at `forms/Login/` with `index.tsx`, `form.config.ts`, and `hooks/useForm.ts`

### Requirement: Form config contract

Each form's `form.config.ts` SHALL export a Zod validation schema and a Zod default-value schema whose shape matches the validation schema.

#### Scenario: Login form config exports its schemas

- **WHEN** the login form module is present
- **THEN** `forms/Login/form.config.ts` exports a validation schema and a default-value schema for the email and password fields

### Requirement: Form hook contract

Each form's `hooks/useForm.ts` SHALL expose the form hook by importing TanStack Form's `useForm` under the `useTanstackForm` alias.

#### Scenario: Login form hook aliases TanStack Form

- **WHEN** the login form module is present
- **THEN** `forms/Login/hooks/useForm.ts` imports `useForm` from TanStack Form as `useTanstackForm`

### Requirement: Submit error callback

Each form's `hooks/useForm.ts` SHALL define a generic error callback and wire it to the form so it is invoked when a submit attempt fails validation.

#### Scenario: Invalid login submit invokes the error callback

- **WHEN** a visitor submits the login form with invalid fields
- **THEN** the form's error callback is invoked and the submit action does not run

#### Scenario: Valid login submit does not invoke the error callback

- **WHEN** a visitor submits the login form with valid email and password fields
- **THEN** the form's error callback is not invoked

### Requirement: Submit-time validation

Submitting a form SHALL validate all of its fields against the validation schema and display error messages for every invalid field instead of completing the submit.

#### Scenario: Empty login form cannot submit

- **WHEN** a visitor submits the login form with empty email and password fields
- **THEN** the submit does not complete and both fields show their error messages

### Requirement: Re-validation on interaction

After validation, the system SHALL re-validate a field whenever its value changes and update that field's error state accordingly.

#### Scenario: Clearing an invalid email keeps it invalid

- **WHEN** a visitor changes an invalid email field to another invalid value
- **THEN** the email field continues to show an error until it holds a valid email

#### Scenario: Fixing an invalid email clears its error

- **WHEN** a visitor changes an invalid email field to a valid email
- **THEN** the email field's error is cleared

### Requirement: Login email validation

The login form's email field SHALL require a non-empty value that is a valid email address.

#### Scenario: Invalid email is rejected

- **WHEN** a visitor enters a value that is not a valid email address into the email field and submits
- **THEN** the email field shows an error indicating a valid email is required

### Requirement: Login password validation

The login form's password field SHALL require a non-empty value.

#### Scenario: Empty password is rejected

- **WHEN** a visitor submits the login form with an empty password field
- **THEN** the password field shows an error indicating a value is required

### Requirement: Login page renders the form

The login page SHALL continue to render the login form at its existing route.

#### Scenario: Login page shows the login form

- **WHEN** a visitor opens the login page
- **THEN** the page displays the login form with the email and password fields

### Requirement: Shared field validators

Forms that apply identical validation to a field SHALL compose that field's validator from `forms/validators.shared.ts`. The module SHALL export field validators separately (`nameValidator`, `emailValidator`, `passwordValidator`, `confirmPasswordValidator`) and SHALL share the password-confirmation match refinement.

#### Scenario: Signup and NewUser compose shared validators

- **WHEN** `forms/Signup/form.config.ts` and `forms/NewUser/form.config.ts` are present
- **THEN** both call the exported name, email, password, and confirm-password validators and the password-confirmation match refinement from `forms/validators.shared.ts`

#### Scenario: Shared field validators preserve Signup behavior

- **WHEN** a shared field validator rejects a value and its error is displayed
- **THEN** the field error message and issue path are the same as before sharing the validator
