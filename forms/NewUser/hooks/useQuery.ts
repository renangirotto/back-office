import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { PostNewUser } from "@/services/new-user"
import { splitFullName } from "@/services/new-user/formatters"

export interface NewUserVariables {
  name: string
  email: string
  password: string
}

export function useNewUserQuery(onCreated: () => void) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ name, email, password }: NewUserVariables) => {
      const { first_name, last_name } = splitFullName(name)
      return PostNewUser(
        { first_name, last_name, email, password },
        { writeAccessCookie: false }
      )
    },
    onSuccess: () => {
      onCreated()

      toast.add({
        type: "success",
        title: "User created",
        description: "The user was created successfully.",
      })

      void queryClient.invalidateQueries({ queryKey: ["list-users"] })
    },
    onError: (error) => {
      toast.add({
        type: "error",
        title: "User creation failed",
        description: error.message,
      })
    },
  })
}
