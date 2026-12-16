"use client"

import { useState } from "react"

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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EditUserForm } from "@/forms/EditUser"
import { NewUserForm } from "@/forms/NewUser"
import { cn } from "@/lib/utils"
import { Pencil, Plus, Trash2 } from "lucide-react"

const AVATAR_URL = "https://reqres.in/img/faces/8-image.jpg"

const users = [
  {
    id: "1",
    name: "George Edwards",
    email: "george.edwards@reqres.in",
    role: "admin",
  },
  {
    id: "2",
    name: "Janet Weaver",
    email: "janet.weaver@reqres.in",
    role: "member",
  },
  { id: "3", name: "Emma Wong", email: "emma.wong@reqres.in", role: "member" },
  { id: "4", name: "Eve Holt", email: "eve.holt@reqres.in", role: "admin" },
]

export default function UsersPage() {
  const [open, setOpen] = useState(false)
  const [formSession, setFormSession] = useState(0)
  const [editOpen, setEditOpen] = useState(false)
  const [selectedUserName, setSelectedUserName] = useState("")
  const [editFormSession, setEditFormSession] = useState(0)

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (nextOpen) {
      setFormSession((session) => session + 1)
    }
  }

  function handleEditOpen(name: string) {
    setSelectedUserName(name)
    setEditFormSession((session) => session + 1)
    setEditOpen(true)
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
          <NewUserForm key={formSession} onCancel={() => setOpen(false)} />
        </DrawerContent>
      </Drawer>
      <Drawer open={editOpen} onOpenChange={setEditOpen} swipeDirection="right">
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Edit User {selectedUserName}</DrawerTitle>
          </DrawerHeader>
          <EditUserForm
            key={editFormSession}
            onCancel={() => setEditOpen(false)}
          />
        </DrawerContent>
      </Drawer>
      <Table>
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
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <Avatar size="sm" className="rounded-md">
                  <AvatarImage
                    className="rounded-md"
                    src={AVATAR_URL}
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
                    onClick={() => handleEditOpen(user.name)}
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-rose-500"
                    aria-label="Delete user"
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
