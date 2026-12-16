import {
  revalidateLogic,
  useForm as useTanstackForm,
} from "@tanstack/react-form"

import { defaultValuesSchema, formSchema } from "@/forms/Login/form.config"
import { useLoginQuery } from "@/forms/Login/hooks/useQuery"

function onError() {
  // Callback function to be called on error
}

export function useForm() {
  const login = useLoginQuery()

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
      if (login.isPending) {
        return
      }

      login.mutate({ email: value.email, password: value.password })
    },
  })

  return { form, isPending: login.isPending }
}
