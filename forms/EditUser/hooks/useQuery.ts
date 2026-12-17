import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { PutEditUser } from "@/services/edit-user"

export function useEditUserQuery() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: PutEditUser,
    onSuccess: () => {
      toast.add({
        type: "success",
        title: "User updated",
        description: "The user was updated successfully.",
      })

      void queryClient.invalidateQueries({ queryKey: ["list-users"] })
    },
    onError: (error) => {
      toast.add({
        type: "error",
        title: "Update failed",
        description: error.message,
      })
    },
  })
}
