import * as z from "zod"

import {
  confirmPasswordValidator,
  emailValidator,
  nameValidator,
  passwordValidator,
  passwordsMatchRefinement,
} from "@/forms/validators.shared"

export const formSchema = z
  .object({
    name: nameValidator,
    email: emailValidator,
    password: passwordValidator,
    confirmPassword: confirmPasswordValidator,
  })
  .superRefine(passwordsMatchRefinement)

export const defaultValuesSchema = z.object({
  name: z.string().default(""),
  email: z.string().default(""),
  password: z.string().default(""),
  confirmPassword: z.string().default(""),
})
