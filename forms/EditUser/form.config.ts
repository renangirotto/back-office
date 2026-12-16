import * as z from "zod"

import { emailValidator, nameValidator } from "@/forms/validators.shared"

export const formSchema = z.object({
  name: nameValidator,
  email: emailValidator,
})

export const defaultValuesSchema = z.object({
  name: z.string().default(""),
  email: z.string().default(""),
})
