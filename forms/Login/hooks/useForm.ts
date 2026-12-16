import {
  revalidateLogic,
  useForm as useTanstackForm,
} from "@tanstack/react-form"

import { defaultValuesSchema, formSchema } from "@/forms/Login/form.config"

function onError() {
  // Callback function to be called on error
}

export function useForm() {
  return useTanstackForm({
    defaultValues: defaultValuesSchema.parse({}),
    validationLogic: revalidateLogic({
      mode: "submit",
      modeAfterSubmission: "change",
    }),
    validators: {
      onDynamic: formSchema,
    },
    onSubmitInvalid: onError,
    onSubmit: async () => {
      // Placeholder: no authentication backend in this change.
    },
  })
}
