import { useMutation } from "@tanstack/react-query"
import { useRouter } from "next/navigation"

import { toast } from "@/components/ui/toast"
import ROUTES from "@/constants/routes"
import { PostLogin } from "@/services/login"
import type { PostLoginRequest } from "@/services/login/types"

const ADMIN_ROLE = "admin"

export function useLoginQuery() {
  const router = useRouter()

  return useMutation({
    mutationFn: ({ email, password }: PostLoginRequest) =>
      PostLogin({ email, password }),
    onSuccess: (result) => {
      if (result.role === ADMIN_ROLE) {
        router.replace(ROUTES.dashboard.users.href)
        return
      }

      router.replace(ROUTES.home.href)
    },
    onError: (error) => {
      toast.add({
        title: "Login failed",
        description: error.message,
        type: "error",
      })
    },
  })
}
