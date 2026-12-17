"use client"

import { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { Pencil, Plus, Trash2 } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import ROUTES from "@/constants/routes"
import { EditUserForm } from "@/forms/EditUser"
import type { EditUserTarget } from "@/forms/EditUser"
import { NewUserForm } from "@/forms/NewUser"
import { cn } from "@/lib/utils"
import { GetListUsers } from "@/services/list-users"
import type { ListUsersUser } from "@/services/list-users/types"

import { DeleteUserDialog } from "./delete-user-dialog"
import type { DeleteUserTarget } from "./delete-user-dialog"

const USERS_HREF = ROUTES.dashboard.users.href
const MAX_VISIBLE_PAGES = 7
const SKELETON_ROW_COUNT = 3

function parsePageParam(value: string | null): number {
  if (!value) return 1
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

function getPageItems(currentPage: number, totalPages: number) {
  if (totalPages <= MAX_VISIBLE_PAGES) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const items: Array<number | "ellipsis"> = [1]
  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)

  if (start > 2) items.push("ellipsis")
  for (let page = start; page <= end; page += 1) items.push(page)
  if (end < totalPages - 1) items.push("ellipsis")
  items.push(totalPages)

  return items
}

function UsersContent() {
  const searchParams = useSearchParams()
  const page = parsePageParam(searchParams.get("page"))

  const { data, isPending, isPlaceholderData } = useQuery({
    queryKey: ["list-users", page],
    queryFn: () => GetListUsers({ page }),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

  const [open, setOpen] = useState(false)
  const [formSession, setFormSession] = useState(0)
  const [editOpen, setEditOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<EditUserTarget | null>(null)
  const [editFormSession, setEditFormSession] = useState(0)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<DeleteUserTarget | null>(
    null
  )

  const isUsersLoading = isPending || isPlaceholderData
  const users = data?.users ?? []
  const currentPage = data?.page ?? page
  const totalPages = data?.total_pages ?? 0
  const previousDisabled = currentPage <= 1
  const nextDisabled = currentPage >= totalPages
  const pageItems = getPageItems(currentPage, totalPages)

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (nextOpen) {
      setFormSession((session) => session + 1)
    }
  }

  function handleEditOpen(user: ListUsersUser) {
    setSelectedUser({ id: user.id, name: user.name, email: user.email })
    setEditFormSession((session) => session + 1)
    setEditOpen(true)
  }

  function handleDeleteOpen(user: ListUsersUser) {
    setDeleteTarget({ id: user.id, name: user.name })
    setDeleteOpen(true)
  }

  return (
    <div className="p-4">
      <Drawer
        open={open}
        onOpenChange={handleOpenChange}
        swipeDirection="right"
      >
        <div className="mb-4 flex justify-end">
          <DrawerTrigger render={<Button type="button" />}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            New user
          </DrawerTrigger>
        </div>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Add new user</DrawerTitle>
          </DrawerHeader>
          <NewUserForm
            key={formSession}
            onCancel={() => setOpen(false)}
            onCreated={() => setOpen(false)}
          />
        </DrawerContent>
      </Drawer>
      <Drawer open={editOpen} onOpenChange={setEditOpen} swipeDirection="right">
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Edit User {selectedUser?.name ?? ""}</DrawerTitle>
          </DrawerHeader>
          {selectedUser && (
            <EditUserForm
              key={editFormSession}
              user={selectedUser}
              onCancel={() => setEditOpen(false)}
              onUpdated={() => setEditOpen(false)}
            />
          )}
        </DrawerContent>
      </Drawer>
      <DeleteUserDialog
        user={deleteTarget}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
      <Table aria-busy={isUsersLoading}>
        <TableHeader>
          <TableRow>
            <TableHead />
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {isUsersLoading
            ? Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
                <TableRow key={`user-skeleton-${index}`} aria-hidden="true">
                  <TableCell>
                    <Skeleton className="size-6 rounded-md" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-40" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-14" />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Skeleton className="size-8 rounded-md" />
                      <Skeleton className="size-8 rounded-md" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            : users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <Avatar size="sm" className="rounded-md">
                      <AvatarImage
                        className="rounded-md"
                        src={user.avatar}
                        alt={user.name}
                      />
                      <AvatarFallback className="rounded-md">
                        {user.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell
                    className={cn(user.role === "admin" && "text-cyan-400")}
                  >
                    {user.role}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Edit user"
                        onClick={() => handleEditOpen(user)}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-rose-500"
                        aria-label="Delete user"
                        onClick={() => handleDeleteOpen(user)}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
        </TableBody>
      </Table>
      {data && totalPages > 0 && (
        <Pagination className="mt-4">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href={
                  previousDisabled
                    ? undefined
                    : `${USERS_HREF}?page=${currentPage - 1}`
                }
                aria-disabled={previousDisabled || undefined}
                className={cn(
                  previousDisabled && "pointer-events-none opacity-50"
                )}
              />
            </PaginationItem>
            {pageItems.map((item, index) =>
              item === "ellipsis" ? (
                <PaginationItem key={`ellipsis-${index}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={item}>
                  <PaginationLink
                    href={`${USERS_HREF}?page=${item}`}
                    isActive={item === currentPage}
                  >
                    {item}
                  </PaginationLink>
                </PaginationItem>
              )
            )}
            <PaginationItem>
              <PaginationNext
                href={
                  nextDisabled
                    ? undefined
                    : `${USERS_HREF}?page=${currentPage + 1}`
                }
                aria-disabled={nextDisabled || undefined}
                className={cn(nextDisabled && "pointer-events-none opacity-50")}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  )
}

export default function UsersPage() {
  return (
    <Suspense fallback={<div className="p-4" />}>
      <UsersContent />
    </Suspense>
  )
}
