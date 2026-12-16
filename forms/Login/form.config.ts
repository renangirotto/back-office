import * as z from "zod"

export const formSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required.")
    .pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Password is required."),
})

export const defaultValuesSchema = z.object({
  email: z.string().default(""),
  password: z.string().default(""),
})
