import * as z from "zod"

export const formSchema = z
  .object({
    name: z.string().superRefine((value, ctx) => {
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
    }),
    email: z
      .string()
      .min(1, "Email is required.")
      .pipe(z.email("Enter a valid email address.")),
    password: z.string().superRefine((value, ctx) => {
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
    }),
    confirmPassword: z.string().min(1, "Confirm password is required."),
  })
  .superRefine((value, ctx) => {
    if (value.confirmPassword && value.confirmPassword !== value.password) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      })
    }
  })

export const defaultValuesSchema = z.object({
  name: z.string().default(""),
  email: z.string().default(""),
  password: z.string().default(""),
  confirmPassword: z.string().default(""),
})
