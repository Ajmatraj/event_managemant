'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { UsersTable } from './componets/UsersTable'
import { UserForm } from './componets/UserForm'
import { Plus, Search, AlertTriangle } from 'lucide-react'
import { ToastContainer, toast } from 'react-toastify'

// ---------------------- FIXED INTERFACES ----------------------

interface Role {
  id: string
  role_name: string
  description: string
}

interface User {
  id: string
  name: string
  email: string
  phone?: string
  avatarImage?: {
    image_url: string | null
  }
  createdAt?: string
  roleId: string
  role?: Role
}

// --------------------------------------------------------------

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // -------------------- FETCH DATA ---------------------------
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)

        const usersRes = await fetch('http://localhost:3000/api/user')
        const usersJson = await usersRes.json()

        // API returns avatarImage, not avatar_image
        const list: User[] = usersJson.users || []

        setUsers(list)
        setFilteredUsers(list)

        const rolesRes = await fetch('http://localhost:3000/api/user/role')
        const rolesJson = await rolesRes.json()
        setRoles(rolesJson.roles || [])

      } catch (error) {
        toast.error('Failed to load users/roles')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // --------------------- SEARCH FILTER -----------------------
  // useEffect(() => {
  //   const filtered = users.filter((user) => {
  //     const q = searchQuery.toLowerCase()
  //     return (
  //       user.name.toLowerCase().includes(q) ||
  //       user.email.toLowerCase().includes(q)
  //     )
  //   })

  //   setFilteredUsers(filtered)
  // }, [searchQuery, users])

  // ------------------- ADD USER ----------------------------
  const handleAddUser = async (formData: Partial<User>) => {
    try {
      const response = await fetch('http://localhost:3000/api/auth/adduser', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) return toast.error('Failed to create user')

      const newUser = await response.json()

      setUsers([...users, newUser.user])
      setIsAddDialogOpen(false)

      toast.success('User created successfully!')
    } catch {
      toast.error('Error creating user')
    }
  }

  // ------------------- UPDATE USER --------------------------
  const handleUpdateUser = async (formData: any) => {
    if (!selectedUser) return

    try {
      const fd = new FormData()

      if (formData.name) fd.append("name", formData.name)
      if (formData.email) fd.append("email", formData.email)
      if (formData.phone) fd.append("phone", formData.phone)
      if (formData.roleId) fd.append("roleId", formData.roleId)

      if (formData.avatarFile) fd.append("avatar", formData.avatarFile)

      const response = await fetch(`http://localhost:3000/api/user/${selectedUser.id}`, {
        method: 'PUT',
        body: fd
      })

      if (!response.ok) return toast.error('Failed to update user')

      const updated = await response.json()

      setUsers((prev) =>
        prev.map((u) => (u.id === selectedUser.id ? updated.user : u))
      )

      toast.success('User updated!')
      setIsEditDialogOpen(false)
      setSelectedUser(null)
    } catch {
      toast.error('Error updating user')
    }
  }

  // ------------------- DELETE USER --------------------------
  const handleDeleteUser = async () => {
    if (!selectedUser) return

    try {
      setIsDeleting(true)

      const res = await fetch(`http://localhost:3000/api/user/${selectedUser.id}`, {
        method: 'DELETE'
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || "Delete failed")
        return
      }

      setUsers((prev) => prev.filter((u) => u.id !== selectedUser.id))
      setIsDeleteDialogOpen(false)
      setSelectedUser(null)
      toast.success("User deleted!")
    } finally {
      setIsDeleting(false)
    }
  }

  // ----------------------- UI ACTIONS ------------------------
  const handleViewUser = (user: User) => {
    setSelectedUser(user)
    setIsViewDialogOpen(true)
  }

  const handleEditUser = (user: User) => {
    setSelectedUser(user)
    setIsEditDialogOpen(true)
  }

  const handleConfirmDelete = (user: User) => {
    setSelectedUser(user)
    setIsDeleteDialogOpen(true)
  }

  return (
    <>
      <ToastContainer />

      <div className="min-h-screen bg-background p-4 sm:p-6">
        <div className="mx-auto max-w-7xl">

          <div className="mb-8">
            <h1 className="text-3xl font-bold">User Management</h1>
            <p className="text-muted-foreground">Manage system users</p>
          </div>

          <Button onClick={() => setIsAddDialogOpen(true)} className="mb-6">
            <Plus className="mr-2 h-4 w-4" />
            Add User
          </Button>

          <Card className="p-4 mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </Card>

          <UsersTable
            users={filteredUsers}
            roles={roles}
            loading={loading}
            onView={handleViewUser}
            onEdit={handleEditUser}
            onDelete={handleConfirmDelete}
          />

        </div>

        {/* ADD USER */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add User</DialogTitle>
            </DialogHeader>
            <UserForm roles={roles} onSubmit={handleAddUser} />
          </DialogContent>
        </Dialog>

        {/* EDIT USER */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
            </DialogHeader>
            {selectedUser && (
              <UserForm
                roles={roles}
                initialData={selectedUser}
                isEditing
                onSubmit={handleUpdateUser}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* DELETE CONFIRM */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-6 w-6 text-destructive" />
                <DialogTitle>Delete User</DialogTitle>
              </div>
              <DialogDescription>
                Are you sure you want to delete {selectedUser?.name}?
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDeleteUser}>
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  )
}
