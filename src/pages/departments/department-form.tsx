import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import type { Department } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/api";

const departmentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  manager: z.string().min(2, "Manager name is required"),
  contact_number: z.string().optional(),
  email: z.string().email("Invalid email address").optional(),
  sub_units: z.array(z.string()).default([]),
});

type FormValues = z.infer<typeof departmentSchema>;

interface DepartmentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  department?: Department;
  onSuccess?: () => void;
}

export function DepartmentForm({ open, onOpenChange, department, onSuccess }: DepartmentFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subUnits, setSubUnits] = useState<string[]>(department?.sub_units || []);
  const [subUnitInput, setSubUnitInput] = useState('');

  const form = useForm<FormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: department || {
      name: "",
      description: "",
      manager: "",
      contact_number: "",
      email: "",
      sub_units: [],
    },
  });

  useEffect(() => {
    if (open && department) {
      form.reset({
        name: department.name,
        description: department.description,
        manager: department.manager,
        contact_number: department.contact_number,
        email: department.email,
      });
      setSubUnits(department.sub_units || []);
    } else if (!open) {
      setSubUnits([]);
      setSubUnitInput('');
      form.reset();
    }
  }, [open, department]);

  const handleSubUnitInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Enter' || e.key === ',') && subUnitInput.trim()) {
      e.preventDefault();
      const newSubUnit = subUnitInput.trim().replace(',', '');
      if (newSubUnit) {
        setSubUnits([...subUnits, newSubUnit]);
        setSubUnitInput('');
      }
    }
  };

  async function onSubmit(data: FormValues) {
    try {
      setIsSubmitting(true);
      const departmentData = {
        name: data.name,
        description: data.description,
        manager: data.manager,
        contact_number: data.contact_number,
        email: data.email,
        sub_units: subUnits
      };

      if (department?.id) {
        await api.departments.update(department.id, departmentData);
        toast.success("Department updated successfully");
      } else {
        await api.departments.create(departmentData);
        toast.success("Department created successfully");
      }
      onOpenChange(false);
      onSuccess?.();
      form.reset();
    } catch (error) {
      console.error("Failed to save department:", error);
      toast.error("Failed to save department");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{department ? 'Edit Department' : 'Add New Department'}</DialogTitle>
          <DialogDescription>
            {department ? 'Update the department details.' : 'Fill in the details to add a department.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Department Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter department name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      placeholder="Enter department description"
                      className="min-h-[100px]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4">
              <FormLabel>Sub Units</FormLabel>
              <Input
                placeholder="Type a sub-unit and press Enter or comma"
                onKeyDown={handleSubUnitInput}
                value={subUnitInput}
                onChange={(e) => setSubUnitInput(e.target.value)}
              />
              {subUnits.length === 0 ? (
                <p className="text-sm text-muted-foreground">No sub-units added yet</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {subUnits.map((unit, index) => (
                    <div key={index} className="bg-secondary text-secondary-foreground px-2 py-1 rounded-md text-sm">
                      {unit}
                    </div>
                  ))}
                </div>
              )}
              <FormDescription>
                Add specific areas or rooms within the department
              </FormDescription>
            </div>

            <FormField
              control={form.control}
              name="manager"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Department Manager</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter manager's name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="contact_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Number</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter contact number" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter department email" type="email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Department
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
} 