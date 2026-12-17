# theme-toggle Specification

## Purpose

Lets visitors choose whether the interface uses its light, dark, or
system-driven appearance from a single control available on every page.

## Requirements

### Requirement: Theme toggle is available on every page

The system SHALL display a theme toggle in the top-right corner of the viewport
on every page, including public routes and dashboard routes. The toggle SHALL
stay in that corner when page content scrolls.

#### Scenario: Public pages show the toggle

- **WHEN** a visitor opens `/`, `/home`, `/login`, or `/signup`
- **THEN** a theme toggle is visible in the top-right corner of the viewport

#### Scenario: Dashboard pages show the toggle

- **WHEN** a visitor opens `/dashboard/home` or `/dashboard/users`
- **THEN** the same theme toggle is visible in the top-right corner of the
  viewport

### Requirement: Toggle button shows the current appearance

The theme toggle SHALL be an icon-only button with the accessible name
`Toggle theme`. It SHALL show a sun icon when the resolved theme is light and a
moon icon when the resolved theme is dark.

#### Scenario: Light appearance shows the sun icon

- **WHEN** the resolved theme is light
- **THEN** the toggle's trigger shows a sun icon and has the accessible name
  `Toggle theme`

#### Scenario: Dark appearance shows the moon icon

- **WHEN** the resolved theme is dark
- **THEN** the toggle's trigger shows a moon icon and has the accessible name
  `Toggle theme`

### Requirement: Toggle exposes the three theme choices

Activating the theme toggle SHALL open a menu aligned to the right edge of the
button containing exactly three options, in this order: `Light`, `Dark`,
`System`. Activating an option SHALL apply that theme and close the menu.

#### Scenario: Opening the toggle shows the theme choices

- **WHEN** a visitor activates the theme toggle
- **THEN** a menu opens aligned to the button's right edge
- **AND** the menu lists `Light`, `Dark`, and `System` in that order

#### Scenario: Selecting an option closes the menu

- **WHEN** a visitor selects any theme option from the open menu
- **THEN** that theme is applied
- **AND** the menu closes

### Requirement: Light and Dark force the selected palette

Selecting `Light` SHALL render the interface with the light palette regardless
of the operating system preference. Selecting `Dark` SHALL render the interface
with the dark palette regardless of the operating system preference. The
chosen appearance SHALL apply to the whole document.

#### Scenario: Selecting Light applies the light palette

- **WHEN** a visitor with a dark operating system preference selects `Light`
- **THEN** the page uses the light appearance

#### Scenario: Selecting Dark applies the dark palette

- **WHEN** a visitor with a light operating system preference selects `Dark`
- **THEN** the page uses the dark appearance

### Requirement: System follows the operating system preference

When the `System` option is selected, the interface SHALL use the appearance
matching the operating system's current color scheme. It SHALL update when the
operating system color scheme changes while `System` remains selected.

#### Scenario: System matches each operating system scheme

- **WHEN** the visitor selects `System`
- **THEN** the interface is light when the operating system prefers light
- **AND** the interface is dark when the operating system prefers dark

#### Scenario: System reacts to an operating system change

- **WHEN** the operating system color scheme changes while `System` is selected
- **THEN** the interface changes to match the new operating system preference

### Requirement: Theme preference persists

The selected theme preference SHALL persist across client-side navigation and
full page reloads within the same browser. When no preference has been stored,
the interface SHALL follow the operating system color scheme.

#### Scenario: A selected theme survives reloads and navigation

- **WHEN** a visitor selects `Dark`, reloads the page, and navigates to another
  page
- **THEN** the interface continues to use the dark appearance

#### Scenario: A first visit follows the operating system

- **WHEN** a visitor opens the app with no stored theme preference
- **THEN** the interface matches the operating system color scheme
