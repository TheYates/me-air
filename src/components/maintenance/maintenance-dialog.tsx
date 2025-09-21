"use client";

import { useState } from "react";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MaintenanceScheduleItem } from "@/types/maintenance";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import {
  useCreateMaintenance,
  useUpdateMaintenance,
} from "@/hooks/use-maintenance";
import { Calendar } from "@/components/ui/calendar";
import { Clock } from "lucide-react";
import { useMaintenanceTypes } from "@/hooks/use-maintenance";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from "sonner";
import { Check, ChevronsUpDown } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

const maintenanceFormSchema = z.object({
  equipmentId: z.string().min(1, "Equipment is required"),
  type: z.string().min(1, "Type is required"),
  date: z.date(),
  time: z.string().min(1, "Time is required"),
  technician: z.string().min(1, "Technician is required"),
  duration: z.number().min(1, "Duration is required"),
  notes: z.string().optional(),
});

type MaintenanceFormValues = z.infer<typeof maintenanceFormSchema>;

interface MaintenanceDialogProps {
  children: React.ReactNode;
  maintenance?: MaintenanceScheduleItem;
  initialDate: Date;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipmentId?: string;
}

export function MaintenanceDialog({
  children,
  maintenance,
  initialDate,
  open,
  onOpenChange,
  equipmentId,
}: MaintenanceDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<MaintenanceFormValues>({
    resolver: zodResolver(maintenanceFormSchema),
    defaultValues: maintenance
      ? {
          equipmentId: maintenance.equipment_id,
          type: maintenance.type,
          date: new Date(maintenance.date),
          time: format(maintenance.date, "HH:mm"),
          technician: maintenance.technician,
          duration: maintenance.duration,
          notes: maintenance.notes,
        }
      : {
          equipmentId: equipmentId || "",
          type: "",
          date: initialDate || new Date(),
          time: format(initialDate || new Date(), "HH:mm"),
          technician: "",
          duration: 0,
          notes: "",
        },
  });

  const { data: equipmentList = [] } = useQuery({
    queryKey: ["equipment"],
    queryFn: () => api.equipment.list({ limit: 100 }),
    select: (response) => {
      return Array.isArray(response) ? response : response?.data || [];
    },
  });

  const { data: maintenanceTypes = [] } = useMaintenanceTypes();

  const createMaintenance = useCreateMaintenance();
  const updateMaintenance = useUpdateMaintenance();

  const handleSubmit = async (data: MaintenanceFormValues) => {
    try {
      const dateTime = new Date(
        `${data.date.toISOString().split("T")[0]}T${data.time}`
      );

      console.log("Form data:", data);

      const maintenanceData = {
        date: dateTime.toISOString(),
        status: "scheduled" as const,
        duration: Number(data.duration),
        equipment_id: data.equipmentId,
        type: String(data.type),
        technician: data.technician,
        notes: data.notes || "",
      };

      console.log("Maintenance data:", maintenanceData);

      if (maintenance) {
        await updateMaintenance.mutateAsync({
          id: maintenance.id,
          data: maintenanceData,
        });
        toast.success("Maintenance updated successfully");
      } else {
        await createMaintenance.mutateAsync(maintenanceData);
        toast.success("Maintenance scheduled successfully");
      }
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to save maintenance:", error);
      toast.error("Failed to save maintenance");
    }
  };

  return (
    <Dialog open={open ?? isOpen} onOpenChange={onOpenChange ?? setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-[600px] sm:w-full">
        <DialogHeader>
          <DialogTitle>
            {maintenance ? "Edit Maintenance" : "Schedule Maintenance"}
          </DialogTitle>
          <DialogDescription>
            {maintenance
              ? "Edit the maintenance details below"
              : "Fill in the details to schedule maintenance"}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="equipmentId"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Equipment</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              "w-full justify-between",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value
                              ? equipmentList.find(
                                  (item) => item.id.toString() === field.value
                                )?.name ||
                                equipmentList.find(
                                  (item) => item.id === Number(field.value)
                                )?.name ||
                                "Select equipment"
                              : "Select equipment"}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-[400px] p-0">
                        <Command>
                          <CommandInput placeholder="Search equipment..." />
                          <CommandEmpty>No equipment found.</CommandEmpty>
                          <CommandList>
                            <CommandGroup>
                              {equipmentList.map((item) => (
                                <CommandItem
                                  key={item.id}
                                  value={item.name}
                                  onSelect={() => {
                                    form.setValue(
                                      "equipmentId",
                                      item.id.toString()
                                    );
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      item.id.toString() === field.value
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                  {item.name} ({item.tag_number})
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {maintenanceTypes.map((type) => (
                          <SelectItem
                            key={type.id}
                            value={type.name.toLowerCase()}
                          >
                            <div className="flex items-center gap-2">
                              <div
                                className={`w-2 h-2 rounded-full ${type.color}`}
                              />
                              <span>{type.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input type="time" {...field} className="pl-8" />
                        <Clock className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration (minutes)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Enter duration"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseInt(e.target.value))
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="technician"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Technician</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter technician name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter any additional notes"
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit">
                {maintenance ? "Update" : "Schedule"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
