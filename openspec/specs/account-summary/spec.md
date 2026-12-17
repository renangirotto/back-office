# account-summary Specification

## Purpose

Let authenticated visitors see a centered greeting and access-level summary on
both home destinations, with a placeholder sign-out action on `/home`.

## Requirements

### Requirement: Full-area centered account summary

The system SHALL display the account summary in a container that fills the
available width and height of the page content region on `/home` and
`/dashboard/home`, and SHALL center the summary both horizontally and
vertically. The container SHALL NOT introduce horizontal or vertical page
scrolling, and SHALL preserve the dashboard sidebar, header, and their scrolling
behavior.

#### Scenario: Account summary fills the page on `/home`

- **WHEN** an authenticated visitor opens `/home`
- **THEN** the account summary container fills the full page width and height
- **AND** the summary is centered horizontally and vertically within that
  container
- **AND** no extra page scroll is introduced

#### Scenario: Account summary fills the available dashboard content region

- **WHEN** an authenticated admin opens `/dashboard/home`
- **THEN** the account summary container fills the full width and height
  available beside the sidebar and below the dashboard header
- **AND** the summary is centered within that content region
- **AND** the sidebar, header, and their scrolling behavior are unchanged

### Requirement: Centered text and content order

All text in the account summary SHALL be center-aligned. The greeting SHALL
appear above the role sentence. Where the account summary includes a `Sign out`
button, the button SHALL appear below the role sentence with spacing between
the role sentence and the button.

#### Scenario: `/home` summary is centered and ordered

- **WHEN** an authenticated visitor views the account summary on `/home`
- **THEN** the greeting, role sentence, and `Sign out` button text are
  center-aligned
- **AND** the greeting appears above the role sentence, which appears above the
  button

#### Scenario: `/dashboard/home` summary is centered and ordered

- **WHEN** an authenticated admin views the account summary on `/dashboard/home`
- **THEN** the greeting and role sentence are center-aligned
- **AND** the greeting appears above the role sentence
- **AND** the account summary contains no button below the role sentence

### Requirement: Greeting shows the session's first name

The system SHALL render the greeting as an `<h1>` element containing
`Hello, <first_name>.`, where `<first_name>` is the first whitespace-delimited
token of the session's `name` value after trimming surrounding whitespace. The
name SHALL come from the session exposed by the existing auth provider.

#### Scenario: Name with multiple words

- **WHEN** the auth provider exposes a session whose `name` is `Ada Lovelace`
- **THEN** the account summary renders an `<h1>` with the exact text
  `Hello, Ada.`

#### Scenario: Name with extra whitespace

- **WHEN** the auth provider exposes a session whose `name` is `  Grace   Hopper  `
- **THEN** the account summary renders an `<h1>` with the exact text
  `Hello, Grace.`
- **AND** the remaining name tokens are not shown in the greeting

### Requirement: Role sentence reflects the session's access level

The system SHALL render below the greeting a role sentence derived from the
session's `role` value exposed by the auth provider. When `role` equals
`admin`, the sentence SHALL be `This is a admin access role.` with `admin`
wrapped in `<strong>`. For every other `role` value, the sentence SHALL be
`This is a member access role.` with `member` wrapped in `<strong>`.

#### Scenario: Admin role

- **WHEN** the auth provider exposes a session whose `role` is `admin`
- **THEN** the role sentence reads `This is a admin access role.`
- **AND** only the word `admin` is wrapped in `<strong>`

#### Scenario: Non-admin role

- **WHEN** the auth provider exposes a session whose `role` is any value other
  than `admin`
- **THEN** the role sentence reads `This is a member access role.`
- **AND** only the word `member` is wrapped in `<strong>`

### Requirement: Summary waits for session data

While the auth provider exposes no session, the system SHALL NOT render a
greeting, role sentence, or content-level `Sign out` button, and SHALL NOT treat
the missing role as member access. When a session becomes available, the
summary SHALL render from that session's `name` and `role`.

#### Scenario: Session has not been populated yet

- **WHEN** the page first renders and the auth provider's session is empty
- **THEN** the account summary shows no greeting, role sentence, or content-level
  `Sign out` button
- **AND** no malformed greeting or member-role fallback is displayed

#### Scenario: Session becomes available

- **WHEN** the auth provider exposes a session after the page has mounted
- **THEN** the account summary displays the greeting and role sentence for that
  session's `name` and `role`

### Requirement: `/home` Sign out button uses the shared sign-out action

The `/home` account summary SHALL include a centered button below the role
sentence labeled `Sign out`, rendered with the existing button component's
default styling and no explicit `variant` override. The `/dashboard/home`
account summary SHALL NOT include this button. Activating the content-level
button SHALL invoke the auth provider's shared sign-out action, clearing the
access cookie and session and redirecting to `/login`.

#### Scenario: `/home` shows the default-variant button

- **WHEN** an authenticated visitor views the account summary on `/home`
- **THEN** a centered `Sign out` button appears below the role sentence
- **AND** the button uses the default styling with no variant selected

#### Scenario: Activating the content-level button signs out

- **WHEN** an authenticated visitor activates the `Sign out` button in the
  `/home` account summary
- **THEN** the configured access cookie is removed and the session is cleared
- **AND** the browser displays `/login`

#### Scenario: Dashboard account summary omits the button

- **WHEN** an authenticated admin views the account summary on
  `/dashboard/home`
- **THEN** the account summary contains no `Sign out` button
- **AND** the existing sidebar footer button remains unchanged
