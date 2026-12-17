"use client"

import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/providers/auth-provider"

interface AccountSummaryProps {
  className?: string
  showSignOut?: boolean
}

export function AccountSummary({
  className,
  showSignOut = false,
}: AccountSummaryProps) {
  const { session, signOut } = useAuth()
  const containerClassName = cn(
    "flex w-full flex-col items-center justify-center gap-4 p-6 text-center",
    className
  )

  if (!session) {
    return <div className={containerClassName} />
  }

  const firstName = session.name.trim().split(/\s+/)[0]
  const roleLabel = session.role === "admin" ? "admin" : "member"

  return (
    <div className={containerClassName}>
      <h1>Hello{firstName && `, ${firstName}`}.</h1>
      <p>
        This is a <strong>{roleLabel}</strong> access role.
      </p>
      {showSignOut ? (
        <Button type="button" onClick={signOut}>
          Sign out
        </Button>
      ) : null}
    </div>
  )
}
