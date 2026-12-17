import { useMutation } from "@tanstack/react-query"
import { useRouter } from "next/navigation"

import { toast } from "@/components/ui/toast"
import ROUTES from "@/constants/routes"
import { PostNewUser } from "@/services/new-user"
import { splitFullName } from "@/services/new-user/formatters"

export interface SignupVariables {
  name: string
  email: string
  password: string
}

export function useSignupQuery() {
  const router = useRouter()

  return useMutation({
    mutationFn: ({ name, email, password }: SignupVariables) => {
      const { first_name, last_name } = splitFullName(name)
      return PostNewUser(
        { first_name, last_name, email, password },
        { writeAccessCookie: true }
      )
    },
    onSuccess: () => {
      router.replace(ROUTES.home.href)
    },
    onError: (error) => {
      toast.add({
        type: "error",
        title: "Registration failed",
        description: error.message,
      })
    },
  })
}
