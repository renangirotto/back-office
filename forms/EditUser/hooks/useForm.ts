import {
  revalidateLogic,
  useForm as useTanstackForm,
} from "@tanstack/react-form"

import { defaultValuesSchema, formSchema } from "@/forms/EditUser/form.config"
import { useEditUserQuery } from "@/forms/EditUser/hooks/useQuery"
import type { ListUsersUser } from "@/services/list-users/types"

export type EditUserTarget = Pick<ListUsersUser, "id" | "name" | "email">

function onError() {
  // Callback function to be called on error
}

export function useForm(user: EditUserTarget, onUpdated: () => void) {
  const editUser = useEditUserQuery()

  const form = useTanstackForm({
    defaultValues: defaultValuesSchema.parse({
      name: user.name,
      email: user.email,
    }),
    validationLogic: revalidateLogic({
      mode: "submit",
      modeAfterSubmission: "change",
    }),
    validators: {
      onDynamic: formSchema,
    },
    onSubmitInvalid: onError,
    onSubmit: async ({ value }) => {
      if (editUser.isPending) {
        return
      }

      editUser.mutate(
        { id: user.id, name: value.name, email: value.email },
        { onSuccess: () => onUpdated() }
      )
    },
  })

  return { form, isPending: editUser.isPending }
}
