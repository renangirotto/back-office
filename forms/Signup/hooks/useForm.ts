import {
  revalidateLogic,
  useForm as useTanstackForm,
} from "@tanstack/react-form"

import { defaultValuesSchema, formSchema } from "@/forms/Signup/form.config"
import { useSignupQuery } from "@/forms/Signup/hooks/useQuery"

function onError() {
  // Callback function to be called on error
}

export function useForm() {
  const signup = useSignupQuery()

  const form = useTanstackForm({
    defaultValues: defaultValuesSchema.parse({}),
    validationLogic: revalidateLogic({
      mode: "submit",
      modeAfterSubmission: "change",
    }),
    validators: {
      onDynamic: formSchema,
    },
    onSubmitInvalid: onError,
    onSubmit: async ({ value }) => {
      if (signup.isPending) {
        return
      }

      signup.mutate({
        name: value.name,
        email: value.email,
        password: value.password,
      })
    },
  })

  return { form, isPending: signup.isPending }
}
