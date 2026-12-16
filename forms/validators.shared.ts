import * as z from "zod"

export const nameValidator = z.string().superRefine((value, ctx) => {
  const trimmedName = value.trim()

  if (!trimmedName) {
    ctx.addIssue({
      code: "custom",
      message: "Full name is required.",
    })
    return
  }

  const nameParts = trimmedName.split(/\s+/)

  if (nameParts.length < 2 || nameParts.some((part) => part.length < 2)) {
    ctx.addIssue({
      code: "custom",
      message:
        "Enter a first name and at least one surname, each at least 2 characters.",
    })
  }
})

export const emailValidator = z
  .string()
  .min(1, "Email is required.")
  .pipe(z.email("Enter a valid email address."))

export const passwordValidator = z.string().superRefine((value, ctx) => {
  if (!value) {
    ctx.addIssue({
      code: "custom",
      message: "Password is required.",
    })
    return
  }

  if (value.length < 8) {
    ctx.addIssue({
      code: "custom",
      message: "Password must be at least 8 characters.",
    })
  }
})

export const confirmPasswordValidator = z
  .string()
  .min(1, "Confirm password is required.")

export function passwordsMatchRefinement(
  value: { password: string; confirmPassword: string },
  ctx: z.RefinementCtx
) {
  if (value.confirmPassword && value.confirmPassword !== value.password) {
    ctx.addIssue({
      code: "custom",
      path: ["confirmPassword"],
      message: "Passwords do not match.",
    })
  }
}
