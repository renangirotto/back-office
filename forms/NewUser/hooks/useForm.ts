import {
  revalidateLogic,
  useForm as useTanstackForm,
} from "@tanstack/react-form"

import { defaultValuesSchema, formSchema } from "@/forms/NewUser/form.config"
import { useNewUserQuery } from "@/forms/NewUser/hooks/useQuery"

function onError() {
  // Callback function to be called on error
}

export function useForm(onCreated: () => void) {
  const newUser = useNewUserQuery(onCreated)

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
      if (newUser.isPending) {
        return
      }

      newUser.mutate({
        name: value.name,
        email: value.email,
        password: value.password,
      })
    },
  })

  return { form, isPending: newUser.isPending }
}
