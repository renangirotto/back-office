# Spec Delta

## ADDED Requirements

### Requirement: Shared field validators

Forms that apply identical validation to a field SHALL compose that field's validator from `forms/validators.shared.ts`. The module SHALL export field validators separately (`nameValidator`, `emailValidator`, `passwordValidator`, `confirmPasswordValidator`) and SHALL share the password-confirmation match refinement.

#### Scenario: Signup and NewUser compose shared validators

- **WHEN** `forms/Signup/form.config.ts` and `forms/NewUser/form.config.ts` are present
- **THEN** both call the exported name, email, password, and confirm-password validators and the password-confirmation match refinement from `forms/validators.shared.ts`

#### Scenario: Shared field validators preserve Signup behavior

- **WHEN** a shared field validator rejects a value and its error is displayed
- **THEN** the field error message and issue path are the same as before sharing the validator
