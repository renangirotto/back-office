# signup Specification

## Purpose

Let visitors sign up for the back office through a form that validates their full name, email address, password, and password confirmation before submission.

## Requirements

### Requirement: Signup form display

The `/signup` page SHALL display a signup form with Full Name, Email, Password, and Confirm Password fields, a Create Account button, and a link to the sign-in page.

#### Scenario: Signup page displays the form

- **WHEN** a visitor opens `/signup`
- **THEN** the page displays the Full Name, Email, Password, and Confirm Password fields, the Create Account button, and the Sign in link

#### Scenario: Signup fields start empty

- **WHEN** a visitor opens `/signup`
- **THEN** the Full Name, Email, Password, and Confirm Password fields have empty values

#### Scenario: Sign in link opens the login page

- **WHEN** a visitor selects the Sign in link
- **THEN** the visitor is taken to the login page

### Requirement: Signup full name validation

The full name field SHALL reject empty or whitespace-only values and values that, after trimming, do not split on whitespace into at least two parts of at least two characters each.

#### Scenario: Name and surname are accepted

- **WHEN** a visitor submits the form with all other fields valid and the full name `John Smith`
- **THEN** the Full Name field shows no validation error

#### Scenario: Multiple surnames are accepted

- **WHEN** a visitor submits the form with all other fields valid and the full name `John van der Berg`
- **THEN** the Full Name field shows no validation error

#### Scenario: Surrounding and repeated whitespace is ignored

- **WHEN** a visitor submits the form with all other fields valid and the full name `  John   Smith  `
- **THEN** the Full Name field shows no validation error

#### Scenario: A single name is rejected

- **WHEN** a visitor submits the form with the full name `John`
- **THEN** the Full Name field shows an error

#### Scenario: A name part shorter than two characters is rejected

- **WHEN** a visitor submits the form with the full name `John S`
- **THEN** the Full Name field shows an error

#### Scenario: An empty or whitespace-only name is rejected

- **WHEN** a visitor submits the form with the full name `   `
- **THEN** the Full Name field shows an error indicating a name is required

### Requirement: Signup email validation

The signup email field SHALL require a non-empty value in a valid email address format.

#### Scenario: Empty email is rejected

- **WHEN** a visitor submits the form with an empty Email field
- **THEN** the Email field shows an error indicating an email address is required

#### Scenario: Invalid email format is rejected

- **WHEN** a visitor submits the form with the email `not-an-email`
- **THEN** the Email field shows an error indicating a valid email address is required

#### Scenario: Valid email is accepted

- **WHEN** a visitor submits the form with all other fields valid and the email `m@example.com`
- **THEN** the Email field shows no validation error

### Requirement: Signup password validation

The signup password field SHALL require a value of at least 8 characters.

#### Scenario: Empty password is rejected

- **WHEN** a visitor submits the form with an empty Password field
- **THEN** the Password field shows an error

#### Scenario: Password shorter than eight characters is rejected

- **WHEN** a visitor submits the form with the password `1234567`
- **THEN** the Password field shows an error

#### Scenario: Password of exactly eight characters is accepted

- **WHEN** a visitor submits the form with all other fields valid and the password `12345678`
- **THEN** the Password field shows no validation error

### Requirement: Signup confirm password validation

The signup Confirm Password field SHALL require a non-empty value that exactly equals the Password field.

#### Scenario: Empty confirmation is rejected

- **WHEN** a visitor submits the form with an empty Confirm Password field
- **THEN** the Confirm Password field shows an error indicating confirmation is required

#### Scenario: Mismatched confirmation is rejected

- **WHEN** a visitor submits the form with the password `12345678` and confirmation `12345679`
- **THEN** the Confirm Password field shows an error indicating the passwords do not match

#### Scenario: Matching confirmation is accepted

- **WHEN** a visitor submits the form with all other fields valid and the password and confirmation both set to `12345678`
- **THEN** the Confirm Password field shows no validation error

#### Scenario: Changing the password updates a matching confirmation

- **WHEN** a visitor has submitted the form with matching password and confirmation, then changes the password to another value of at least eight characters that differs from the confirmation
- **THEN** the Confirm Password field shows an error indicating the passwords do not match

### Requirement: Signup validation timing

The signup form SHALL show no field errors before the first submission attempt, SHALL validate every field on submission without completing an invalid submission, and SHALL revalidate field changes after the first submission attempt.

#### Scenario: No errors appear before the first submission

- **WHEN** a visitor enters an invalid email and moves focus away without submitting the form
- **THEN** no field validation error is shown

#### Scenario: Empty submission shows errors for every field

- **WHEN** a visitor submits the form with all fields empty
- **THEN** every field shows an error and the submission does not complete

#### Scenario: Correcting a field after submission clears its error

- **WHEN** a visitor has submitted the form with an invalid password and then enters a password of at least eight characters
- **THEN** the Password field's error is cleared

#### Scenario: Invalidating a field after submission shows its error

- **WHEN** a visitor has submitted the form with a valid name and then changes the full name to `John`
- **THEN** the Full Name field shows an error
