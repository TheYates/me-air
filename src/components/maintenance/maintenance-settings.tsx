"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Trash, Plus, Check, Loader2 } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useMaintenanceTypes, useCreateMaintenanceType, useUpdateMaintenanceType, useDeleteMaintenanceType } from "@/hooks/use-maintenance"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { toast } from "sonner"

const COLORS = [
  { name: 'Red', value: 'bg-red-500' },
  { name: 'Green', value: 'bg-green-500' },
  { name: 'Blue', value: 'bg-blue-500' },
  { name: 'Yellow', value: 'bg-yellow-500' },
  { name: 'Purple', value: 'bg-purple-500' },
  { name: 'Pink', value: 'bg-pink-500' },
  { name: 'Orange', value: 'bg-orange-500' },
  { name: 'Teal', value: 'bg-teal-500' },
  { name: 'Indigo', value: 'bg-indigo-500' },
  { name: 'Cyan', value: 'bg-cyan-500' },
  { name: 'Lime', value: 'bg-lime-500' },
  { name: 'Emerald', value: 'bg-emerald-500' },
  { name: 'Violet', value: 'bg-violet-500' },
  { name: 'Fuchsia', value: 'bg-fuchsia-500' },
  { name: 'Rose', value: 'bg-rose-500' },
  { name: 'Sky', value: 'bg-sky-500' }
]

interface MaintenanceType {
  id: string
  name: string
  color: string
}

interface MaintenanceSettingsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function MaintenanceSettings({ open, onOpenChange }: MaintenanceSettingsProps) {
  const { data: types = [] } = useMaintenanceTypes();
  const createType = useCreateMaintenanceType();
  const updateType = useUpdateMaintenanceType();
  const deleteType = useDeleteMaintenanceType();
  const [newType, setNewType] = useState('');
  const [typeToDelete, setTypeToDelete] = useState<string | null>(null);

  const handleAddType = async () => {
    if (newType.trim()) {
      try {
        await createType.mutateAsync({ 
          name: newType, 
          color: 'bg-gray-500' 
        });
        setNewType('');
        toast.success('Type added successfully');
      } catch (error) {
        toast.error('Failed to add type');
      }
    }
  }

  const handleDeleteType = async (id: string) => {
    try {
      await deleteType.mutateAsync(id);
      setTypeToDelete(null);
      toast.success('Type deleted successfully');
    } catch (error) {
      toast.error('Failed to delete type');
    }
  }

  const handleColorChange = async (id: string, color: string) => {
    try {
      await updateType.mutateAsync({ id, data: { color } });
      toast.success('Color updated successfully');
    } catch (error) {
      toast.error('Failed to update color');
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Maintenance Types</DialogTitle>
            <DialogDescription>
              Manage the types of maintenance activities.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Add new type..."
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddType()}
              />
              <Button 
                onClick={handleAddType} 
                disabled={createType.isPending}
              >
                {createType.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </Button>
            </div>
            <div className="space-y-2">
              {types.map((type) => (
                <div key={type.id} className="flex items-center justify-between p-2 border rounded-md">
                  <div className="flex items-center gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="sm" className="p-0 h-6 w-6">
                          <div className={`w-full h-full rounded-full ${type.color}`} />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-64">
                        <div className="grid grid-cols-4 gap-2">
                          {COLORS.map((color) => (
                            <Button
                              key={color.value}
                              variant="ghost"
                              size="sm"
                              className="p-0 h-8 w-8 relative"
                              onClick={() => handleColorChange(type.id, color.value)}
                            >
                              <div className={`w-full h-full rounded-full ${color.value}`} />
                              {type.color === color.value && (
                                <Check className="h-3 w-3 absolute text-white" />
                              )}
                            </Button>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                    <span>{type.name}</span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => setTypeToDelete(type.id)}
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!typeToDelete} onOpenChange={() => setTypeToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this maintenance type.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => typeToDelete && handleDeleteType(typeToDelete)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
} 