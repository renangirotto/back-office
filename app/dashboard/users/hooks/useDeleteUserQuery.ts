import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { DeleteUser } from "@/services/delete-user"

export function useDeleteUserQuery() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: DeleteUser,
    onSuccess: () => {
      toast.add({
        type: "success",
        title: "User deleted",
        description: "The user was deleted successfully.",
      })

      void queryClient.invalidateQueries({ queryKey: ["list-users"] })
    },
    onError: (error) => {
      toast.add({
        type: "error",
        title: "Delete failed",
        description: error.message,
      })
    },
  })
}
