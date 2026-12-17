"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { ListUsersUser } from "@/services/list-users/types"

import { useDeleteUserQuery } from "./hooks/useDeleteUserQuery"

export type DeleteUserTarget = Pick<ListUsersUser, "id" | "name">

interface DeleteUserDialogProps {
  user: DeleteUserTarget | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DeleteUserDialog({
  user,
  open,
  onOpenChange,
}: DeleteUserDialogProps) {
  const mutation = useDeleteUserQuery()

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && mutation.isPending) {
      return
    }

    onOpenChange(nextOpen)
  }

  function handleConfirm() {
    if (!user || mutation.isPending) {
      return
    }

    mutation.mutate({ id: user.id }, { onSuccess: () => onOpenChange(false) })
  }

  return (
    <Dialog open={open && user !== null} onOpenChange={handleOpenChange}>
      {user && (
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete user</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the user {user.name}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-row">
            <Button
              type="button"
              variant="ghost"
              className="flex-1"
              disabled={mutation.isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="flex-1 bg-rose-500 text-white hover:bg-rose-600"
              disabled={mutation.isPending}
              aria-busy={mutation.isPending}
              onClick={handleConfirm}
            >
              Yes, Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  )
}
