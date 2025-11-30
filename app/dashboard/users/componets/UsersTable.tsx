'use client'

import { Button } from '@/components/ui/button'
import { Eye, Edit2, Trash2 } from 'lucide-react'
import Image from 'next/image'
import React from 'react'

interface Role {
  id: string
  roleName: string
}

interface User {
  id: string
  username: string
  email: string
  phone?: string
  avatarImage?: {
    url: string
  }
  createdAt?: string
  roleId: string
  role?: {
    id: string
    roleName: string
  }
}

interface UsersTableProps {
  users: User[]
  roles: Role[]
  loading: boolean
  onView: (user: User) => void
  onEdit: (user: User) => void
  onDelete: (user: User) => void
  onRoleChange?: (userId: string, roleId: string) => void
}

export function UsersTable({
  users,
  roles,
  loading,
  onView,
  onEdit,
  onDelete,
  onRoleChange,
}: UsersTableProps) {
  
  const getRoleName = (roleId: string) => {
    return roles.find((r) => r.id === roleId)?.roleName || 'Unknown';
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-muted-foreground">Loading users...</p>
      </div>
    )
  }

  if (users.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card p-12">
        <p className="text-muted-foreground">No users found</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto border border-border rounded-lg bg-card">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Profile</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Username</th>
            <th className="hidden sm:table-cell px-4 py-3 text-left text-sm font-semibold text-foreground">Email</th>
            <th className="hidden md:table-cell px-4 py-3 text-left text-sm font-semibold text-foreground">Role</th>
            <th className="px-4 py-3 text-right text-sm font-semibold text-foreground">Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr
              key={user.id}
              className="border-b border-border hover:bg-muted/30 transition-colors"
            >
              {/* Avatar */}
              <td className="px-4 py-3 text-sm text-foreground">
                {user.avatarImage?.url ? (
                  <Image
                    src={user.avatarImage.url}
                    alt={user.username}
                    width={40}
                    height={40}
                    className="rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-sm font-semibold text-gray-700">
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                )}
              </td>

              {/* Username */}
              <td className="px-4 py-3 text-sm text-foreground">
                <div className="font-medium">{user.username}</div>
                <div className="text-xs text-muted-foreground sm:hidden">{user.email}</div>
              </td>

              {/* Email */}
              <td className="hidden sm:table-cell px-4 py-3 text-sm text-muted-foreground">
                {user.email}
              </td>

              {/* Role */}
              <td className="hidden md:table-cell px-4 py-3 text-sm text-muted-foreground">
                {user.role?.roleName || getRoleName(user.roleId)}
              </td>

              {/* Actions */}
              <td className="px-4 py-3 text-right">
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="sm" onClick={() => onView(user)} title="View">
                    <Eye className="h-4 w-4" />
                  </Button>

                  <Button variant="ghost" size="sm" onClick={() => onEdit(user)} title="Edit">
                    <Edit2 className="h-4 w-4" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(user)}
                    title="Delete"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </td>

            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
