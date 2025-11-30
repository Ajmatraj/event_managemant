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
import { Plus, Search, AlertTriangle } from 'lucide-react'
import { ToastContainer, toast } from 'react-toastify';
import { EventtypeForm } from './components/EventtypeForm'
import { EventtypeTable } from './components/EventtypeTable'

interface Category {
  id: string
  name: string
  description: string
}

export default function CategoriesPage() {
  const [eventtype, setEventtype] = useState<Category[]>([])
  const [filteredEventType, setFilteredEventtype] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedEventtype, setSelectedEventtype] = useState<Category | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Fetch eventtype
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true)
        const response = await fetch('http://localhost:3000/api/eventtype')
        const data = await response.json()
        // API may return different property names; handle variations
        const rawList = data.eventTypes || data.eventtype || data.event_types || data || []
        // Ensure each item has a description to avoid runtime errors when filtering
        const categoryList = Array.isArray(rawList)
          ? rawList.map((c: any) => ({ id: c.id, name: c.name, description: c.description || '' }))
          : []

        setEventtype(categoryList)
        setFilteredEventtype(categoryList)
      } catch (error) {
        console.error('Error fetching eventtype:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [])

  // Filter eventtype based on search
  useEffect(() => {
    const q = searchQuery.toLowerCase()
    const filtered = eventtype.filter((cat) =>
      (cat?.name || '').toLowerCase().includes(q)
    )
    setFilteredEventtype(filtered)
  }, [searchQuery, eventtype])

  const handleAddEventtype = async (formData: { name: string; }) => {
    try {
      const response = await fetch('http://localhost:3000/api/eventtype', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const newCategory = await response.json()
        // Normalize response: API may return { category } or { eventType } or the created object directly
        const created = newCategory?.category || newCategory?.eventType || newCategory?.event_type || newCategory || null
        const normalized = created
          ? { id: created.id, name: created.name, description: created.description || '' }
          : null
        if (normalized) setEventtype((prev) => [...prev, normalized])
        setIsAddDialogOpen(false)
        toast.success('event type created successfully!')
      }
    } catch (error) {
      console.error('Error creating event type:', error)
      toast.error('Failed to create event type')
    }
  }

  const handleUpdateEventtype = async (formData: { name: string; description: string }) => {
    if (!selectedEventtype) return

    try {
      const response = await fetch(
        `http://localhost:3000/api/eventtype/${selectedEventtype.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        }
      )

      if (response.ok) {
          const updatedCategory = await response.json()
          const updated = updatedCategory?.category || updatedCategory?.eventType || updatedCategory?.event_type || updatedCategory || null
          const normalized = updated
            ? { id: updated.id, name: updated.name, description: updated.description || '' }
            : null
          setEventtype(
            eventtype.map((cat) => (cat.id === selectedEventtype.id ? (normalized || cat) : cat))
          )
        setIsEditDialogOpen(false)
        setSelectedEventtype(null)
        toast.success('Category updated successfully!')
      }
    } catch (error) {
      console.error('Error updating category:', error)
      toast.error('Failed to update category')
    }
  }

  const handleDeleteEventtype = async () => {
    if (!selectedEventtype) return;

    try {
      setIsDeleting(true);

      const response = await fetch(
        `http://localhost:3000/api/eventtype/${selectedEventtype.id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        // Server sent a custom error → Show it
        toast.error(data.error || "Failed to delete category");
        return;
      }

      // Success
      setEventtype((prev) =>
        prev.filter((cat) => cat.id !== selectedEventtype.id)
      );

      setIsDeleteDialogOpen(false);
      setSelectedEventtype(null);

      toast.success("Category deleted successfully!");
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleViewCategory = (category: Category) => {
    setSelectedEventtype(category)
    setIsViewDialogOpen(true)
  }

  const handleEditCategory = (category: Category) => {
    setSelectedEventtype(category)
    setIsEditDialogOpen(true)
  }

  const handleConfirmDelete = (category: Category) => {
    setSelectedEventtype(category)
    setIsDeleteDialogOpen(true)
  }

  const handleClearSearch = () => {
    setSearchQuery('')
  }

  return (
    <>
      <ToastContainer />
      <div className="min-h-screen bg-background p-4 sm:p-6">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Event types Management</h1>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              Create, update, and manage event eventtype
            </p>
          </div>

          {/* Add Category Button */}
          <div className="mb-6">
            <Button
              onClick={() => setIsAddDialogOpen(true)}
              className="bg-primary hover:bg-primary/90"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Event types
            </Button>
          </div>

          {/* Filters and Search */}
          <Card className="mb-6 border-border bg-card p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              {searchQuery && (
                <Button variant="outline" onClick={handleClearSearch} className="w-full sm:w-auto">
                  Clear
                </Button>
              )}
            </div>
          </Card>

          {/* Categories Table */}
          <EventtypeTable
            eventtype={filteredEventType}
            loading={loading}
            onView={handleViewCategory}
            onEdit={handleEditCategory}
            onDelete={handleConfirmDelete}
          />
        </div>

        {/* Add Category Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-md mx-auto">
            <DialogHeader>
              <DialogTitle>Add New Category</DialogTitle>
              <DialogDescription>
                Create a new event category for your platform
              </DialogDescription>
            </DialogHeader>
            <EventtypeForm onSubmit={handleAddEventtype} />
          </DialogContent>
        </Dialog>

        {/* Edit event type Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-md mx-auto">
            <DialogHeader>
              <DialogTitle>Edit event Type</DialogTitle>
              <DialogDescription>
                Update the event type details
              </DialogDescription>
            </DialogHeader>
            {selectedEventtype && (
              <EventtypeForm
                onSubmit={handleUpdateEventtype}
                initialData={{
                  name: selectedEventtype.name,
                  description: selectedEventtype.description,
                }}
                isEditing
              />
            )}
          </DialogContent>
        </Dialog>

        {/* View Category Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-lg mx-auto">
            <DialogHeader>
              <DialogTitle className="text-foreground">{selectedEventtype?.name}</DialogTitle>
              <DialogDescription>
                Event Type : {selectedEventtype?.name}
              </DialogDescription>
            </DialogHeader>
            {selectedEventtype && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-foreground">Description</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{selectedEventtype.description}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsViewDialogOpen(false)
                      handleEditCategory(selectedEventtype)
                    }}
                    className="w-full sm:w-auto"
                  >
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      setIsViewDialogOpen(false)
                      handleConfirmDelete(selectedEventtype)
                    }}
                    className="w-full sm:w-auto"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent className="max-w-sm mx-auto">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <DialogTitle className="text-destructive">Delete Category</DialogTitle>
                </div>
              </div>
              <DialogDescription className="mt-4">
                Are you sure you want to delete <span className="font-semibold text-foreground">"{selectedEventtype?.name}"</span>? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col-reverse sm:flex-row gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setIsDeleteDialogOpen(false)}
                disabled={isDeleting}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteEventtype}
                disabled={isDeleting}
                className="w-full sm:w-auto"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  )
}
