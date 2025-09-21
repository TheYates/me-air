import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { ImagePlus, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api } from "@/lib/api";
import type { Equipment } from "@/types/equipment";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useQuery } from "@tanstack/react-query";
import type { Department } from "@/types";

const equipmentFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  manufacturer: z.string().min(2, "Manufacturer must be at least 2 characters"),
  country_of_origin: z.string().optional(),
  year_of_manufacture: z.string().optional(),
  date_of_installation: z.string().optional().nullable(),
  tag_number: z.string().min(2, "Tag number is required"),
  owner: z.string().optional(),
  maintained_by: z.string().optional(),
  warranty_info: z.string().optional(),
  department_id: z.number().min(1, "Department is required"),
  sub_unit: z.string().min(1, "Sub unit is required"),
  model: z.string().optional(),
  mfg_number: z.string().optional(),
  serial_number: z.string().min(1, "Serial number is required"),
  purchase_type: z.enum(["purchase", "lease", "rental"]),
  purchase_date: z.string().optional().nullable(),
  purchase_order_number: z.string().optional(),
  purchase_cost: z.string().optional(),
  lease_id: z.string().optional(),
  has_service_contract: z.boolean().default(false),
  service_organization: z.string().optional(),
  status: z.enum(["operational", "maintenance", "broken", "retired"]).default("operational"),
  photo: z.instanceof(FileList).optional(),
  service_types: z.array(z.string()).optional(),
  contact_info: z.string().optional(),
  employee_number: z.string().optional(),
});

type FormValues = z.infer<typeof equipmentFormSchema>;

interface EquipmentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipment?: Equipment;
  onSuccess?: () => void;
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <div className="border-b pb-2">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      </div>
      <div className="grid grid-cols-2 gap-6">
        {children}
      </div>
    </div>
  );
}

const formatGHSCurrency = (amount: string | number | null | undefined) => {
  if (!amount) return '';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-GH', {
    style: 'currency',
    currency: 'GHS',
    minimumFractionDigits: 2,
  }).format(num);
};

export function EquipmentForm({ open, onOpenChange, equipment, onSuccess }: EquipmentFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(equipment?.photo_url || null);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(equipmentFormSchema),
    defaultValues: equipment ? {
      ...equipment,
      year_of_manufacture: equipment.year_of_manufacture?.toString() || '',
      date_of_installation: (equipment as any).date_of_installation || '',
      department_id: equipment.department_id,
      sub_unit: equipment.sub_unit || '',
      purchase_cost: equipment.purchase_cost?.toString() || '',
      warranty_info: equipment.warranty_info || '',
      owner: equipment.owner || '',
      maintained_by: equipment.maintained_by || '',
      model: equipment.model || '',
      mfg_number: equipment.mfg_number || '',
      serial_number: equipment.serial_number || '',
      purchase_order_number: equipment.purchase_order_number || '',
      lease_id: equipment.lease_id || '',
      service_organization: equipment.service_organization || '',
      contact_info: equipment.contact_info || '',
      employee_number: equipment.employee_number || '',
      country_of_origin: equipment.country_of_origin || '',
      service_types: Array.isArray(equipment.service_types) 
        ? equipment.service_types 
        : equipment.service_types 
          ? JSON.parse(equipment.service_types as string) 
          : [],
      has_service_contract: Boolean(equipment.has_service_contract),
    } : {
      name: "",
      manufacturer: "",
      country_of_origin: "",
      year_of_manufacture: "",
      date_of_installation: "",
      tag_number: "",
      owner: "",
      maintained_by: "",
      warranty_info: "",
      department_id: undefined,
      sub_unit: "",
      model: "",
      mfg_number: "",
      serial_number: "",
      status: "operational",
      purchase_type: "purchase",
      purchase_date: "",
      purchase_order_number: "",
      purchase_cost: "",
      lease_id: "",
      has_service_contract: false,
      service_organization: "",
      service_types: [],
      contact_info: "",
      employee_number: "",
    },
  });

  // Reset form when equipment changes
  useEffect(() => {
    if (equipment) {
      form.reset({
        ...equipment,
        year_of_manufacture: equipment.year_of_manufacture?.toString() || '',
        date_of_installation: (equipment as any).date_of_installation || '',
        department_id: equipment.department_id,
        sub_unit: equipment.sub_unit || '',
        purchase_cost: equipment.purchase_cost?.toString() || '',
        warranty_info: equipment.warranty_info || '',
        owner: equipment.owner || '',
        maintained_by: equipment.maintained_by || '',
        model: equipment.model || '',
        mfg_number: equipment.mfg_number || '',
        serial_number: equipment.serial_number || '',
        purchase_order_number: equipment.purchase_order_number || '',
        lease_id: equipment.lease_id || '',
        service_organization: equipment.service_organization || '',
        contact_info: equipment.contact_info || '',
        employee_number: equipment.employee_number || '',
        country_of_origin: equipment.country_of_origin || '',
        service_types: Array.isArray(equipment.service_types) 
          ? equipment.service_types 
          : equipment.service_types 
            ? JSON.parse(equipment.service_types as string) 
            : [],
        has_service_contract: Boolean(equipment.has_service_contract),
      });
    }
  }, [equipment, form]);

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      form.setValue("photo", event.target.files as FileList);
    }
  };

  const handleClose = () => {
    const isDirty = form.formState.isDirty;
    if (isDirty) {
      setShowConfirmClose(true);
    } else {
      onOpenChange(false);
    }
  };

  async function onSubmit(data: FormValues) {
    console.log("Form submitted with data:", data);
    console.log("Form errors:", form.formState.errors);
    
    // Check if there are any validation errors
    if (Object.keys(form.formState.errors).length > 0) {
      const errorFields = Object.keys(form.formState.errors);
      console.error("Validation errors:", form.formState.errors);
      
      // Show toast with error fields
      toast.error(`Please fix the following fields: ${errorFields.join(', ')}`);
      
      // Switch to the tab containing the first error
      const tabsWithFields: Record<string, string[]> = {
        "details": ["name", "tag_number", "year_of_manufacture", "manufacturer", "country_of_origin", "owner", "maintained_by", "photo", "warranty_info"],
        "location": ["department_id", "sub_unit", "model", "mfg_number", "serial_number"],
        "costs": ["purchase_type", "purchase_date", "purchase_cost", "purchase_order_number", "lease_id"],
        "service": ["has_service_contract", "service_organization", "service_types", "contact_info", "employee_number"]
      };
      
      for (const [tab, fields] of Object.entries(tabsWithFields)) {
        if (fields.some(field => errorFields.includes(field))) {
          setActiveTab(tab);
          break;
        }
      }
      
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      const formData = new FormData();
      
      // Handle numeric fields properly
      const processedData = {
        ...data,
        purchase_cost: data.purchase_cost ? data.purchase_cost.replace(/,/g, '') : undefined,
        year_of_manufacture: data.year_of_manufacture || undefined,
        department_id: data.department_id.toString(),
        service_types: data.service_types?.join(',') || ''
      };

      console.log("Processed data:", processedData);

      // Append all form fields to FormData
      Object.entries(processedData).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          formData.append(key, value.toString());
        }
      });

      // Handle file upload
      if (data.photo instanceof FileList && data.photo.length > 0) {
        formData.append('photo', data.photo[0]);
      }

      console.log("About to submit to API", equipment?.id ? "update" : "create");

      if (equipment?.id) {
        const result = await api.equipment.update(equipment.id, formData);
        console.log("Update response:", result);
        toast.success("Equipment updated successfully");
      } else {
        const result = await api.equipment.create(formData);
        console.log("Create response:", result);
        toast.success("Equipment created successfully");
      }

      onOpenChange(false);
      onSuccess?.();
      form.reset();
    } catch (error) {
      console.error('Failed to save equipment:', error);
      
      // More specific error messages based on the error
      if (error instanceof Error) {
        if (error.message.includes('Network Error')) {
          toast.error('Network error: Please check your connection and try again');
        } else if (error.message.includes('timeout')) {
          toast.error('Request timed out: The server took too long to respond');
        } else {
          toast.error(`Error: ${error.message}`);
        }
      } else {
        toast.error('Failed to save equipment: Unknown error');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const { data: departments } = useQuery<Department[]>({
    queryKey: ['departments'],
    queryFn: () => api.departments.list()
  });

  // Add this useEffect to handle department selection on load
  useEffect(() => {
    if (departments && equipment?.department_id) {
      const dept = departments.find(d => d.id === equipment.department_id);
      if (dept) {
        setSelectedDepartment(dept);
      }
    }
  }, [departments, equipment]);

  // Add state for selected department
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);

  // Add state for active tab
  const [activeTab, setActiveTab] = useState("details");
  
  // Define tab values array for navigation
  const tabValues = ["details", "location", "costs", "service"];

  // Update navigation functions to work with string values
  const handlePrevious = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent form submission
    const currentIndex = tabValues.indexOf(activeTab);
    if (currentIndex > 0) {
      setActiveTab(tabValues[currentIndex - 1]);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent form submission
    const currentIndex = tabValues.indexOf(activeTab);
    if (currentIndex < tabValues.length - 1) {
      setActiveTab(tabValues[currentIndex + 1]);
    }
  };

  const isFormValid = !Object.keys(form.formState.errors).length && form.formState.isDirty;

  return (
    <>
      <Dialog 
        open={open} 
        onOpenChange={(open) => {
          if (!open) {
            handleClose();
          }
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {equipment ? "Edit Equipment" : "Add Equipment"}
            </DialogTitle>
            <DialogDescription>
              Enter the equipment details below. Required fields are marked with an asterisk (*).
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid grid-cols-4 mb-4">
                  <TabsTrigger value="details">Equipment Details</TabsTrigger>
                  <TabsTrigger value="location">Location & Model</TabsTrigger>
                  <TabsTrigger value="costs">Costs</TabsTrigger>
                  <TabsTrigger value="service">Service</TabsTrigger>
                </TabsList>

                {/* Combined Equipment Details Tab */}
                <TabsContent value="details">
                  <Card>
                    <CardContent className="pt-6 space-y-6">
                      {/* Primary Information */}
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Name *</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Enter equipment name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-3 gap-6">
                        <FormField
                          control={form.control}
                          name="tag_number"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tag Number *</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Enter tag number" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="year_of_manufacture"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Year Manufactured</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" placeholder="YYYY" className="w-full" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="date_of_installation"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Date of Installation</FormLabel>
                              <FormControl>
                                <Input
                                  type="date"
                                  {...field}
                                  value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''}
                                  onChange={(e) => {
                                    if (e.target.value) {
                                      field.onChange(e.target.value);
                                    } else {
                                      field.onChange(null);
                                    }
                                  }}
                                  placeholder="YYYY-MM-DD"
                                  max={new Date().toISOString().split('T')[0]} // Prevent future dates
                                />
                              </FormControl>
                              <FormDescription>
                                {/* When the equipment was installed (YYYY-MM-DD) */}
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="manufacturer"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Manufacturer *</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Enter manufacturer" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                      </div>

                      <div className="grid grid-cols-3 gap-6">
                        <FormField
                          control={form.control}
                          name="country_of_origin"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Country</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Country of origin" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="owner"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Owner</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Equipment owner" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="maintained_by"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Maintained By</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Maintainer" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      
                      </div>

                      {/* Photo Section */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">Equipment Photo</h3>
                        <div className="flex items-center gap-4">
                          <div className="border rounded-md flex items-center justify-center w-32 h-32 bg-muted">
                            {photoPreview ? (
                              <img
                                src={photoPreview}
                                alt="Equipment preview"
                                className="w-full h-full object-cover rounded-md"
                              />
                            ) : (
                              <ImagePlus className="h-8 w-8 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1">
                            <Input 
                              type="file" 
                              accept="image/*" 
                              onChange={handlePhotoChange} 
                              className="cursor-pointer" 
                            />
                            <p className="text-sm text-muted-foreground mt-2">
                              Upload a clear photo of the equipment. Max size: 5MB.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Additional Details */}
                     
                      <FormField
                        control={form.control}
                        name="warranty_info"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Warranty Information</FormLabel>
                            <FormControl>
                              <Textarea {...field} placeholder="Enter warranty details" className="h-20" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Location Tab */}
                <TabsContent value="location">
                  <Card>
                    <CardContent className="pt-6 space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="department_id"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Department *</FormLabel>
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => {
                                  field.onChange(Number(value));
                                  const dept = departments?.find(d => d.id === Number(value));
                                  setSelectedDepartment(dept || null);
                                }}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select department" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {departments?.map((dept) => (
                                    <SelectItem key={dept.id} value={dept.id.toString()}>
                                      {dept.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="sub_unit"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Sub Unit *</FormLabel>
                              <Select
                                value={field.value || ""}
                                onValueChange={field.onChange}
                                disabled={!selectedDepartment}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select sub unit" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {selectedDepartment?.sub_units?.map((unit) => (
                                    <SelectItem key={unit} value={unit}>
                                      {unit}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <Separator className="my-6" />
                      
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">Model Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField
                            control={form.control}
                            name="model"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Model</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="Enter model name/number" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="mfg_number"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>MFG Number</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="Enter manufacturing number" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <FormField
                          control={form.control}
                          name="serial_number"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Serial Number *</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Enter serial number" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Costs Tab */}
                <TabsContent value="costs">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="grid gap-6">
                        <FormField
                          control={form.control}
                          name="purchase_type"
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormLabel>Purchase Type *</FormLabel>
                              <FormControl>
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                  className="flex flex-col space-y-1"
                                >
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="purchase" />
                                    </FormControl>
                                    <FormLabel className="font-normal">Purchase</FormLabel>
                                  </FormItem>
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="lease" />
                                    </FormControl>
                                    <FormLabel className="font-normal">Lease</FormLabel>
                                  </FormItem>
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="rental" />
                                    </FormControl>
                                    <FormLabel className="font-normal">Rental</FormLabel>
                                  </FormItem>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField
                            control={form.control}
                            name="purchase_date"
                            render={({ field }) => (
                              <FormItem className="flex flex-col">
                                <FormLabel>Purchase Date</FormLabel>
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
                                          format(new Date(field.value), "PPP")
                                        ) : (
                                          <span>Pick a date</span>
                                        )}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                      </Button>
                                    </FormControl>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                      mode="single"
                                      selected={field.value ? new Date(field.value) : undefined}
                                      onSelect={(date) => field.onChange(date ? date.toISOString() : null as any)}
                                      disabled={(date) =>
                                        date > new Date() || date < new Date("1900-01-01")
                                      }
                                      initialFocus
                                    />
                                  </PopoverContent>
                                </Popover>
                                <FormDescription>
                                  Date when the equipment was acquired
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="purchase_cost"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Purchase Cost</FormLabel>
                                <FormControl>
                                  <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                                      GHS
                                    </span>
                                    <Input 
                                      {...field}
                                      type="text"
                                      inputMode="decimal"
                                      placeholder="0.00"
                                      className="pl-12"
                                      value={field.value ?? ''}
                                      onChange={(e) => {
                                        const value = e.target.value.replace(/[^\d.]/g, '');
                                        const parts = value.split('.');
                                        const formatted = parts.length > 1 
                                          ? `${parts[0]}.${parts[1]}`
                                          : value;
                                        field.onChange(formatted || '');
                                      }}
                                      onBlur={(e) => {
                                        if (field.value) {
                                          const num = parseFloat(field.value);
                                          const formatted = num.toLocaleString('en', {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                          });
                                          field.onChange(formatted || '');
                                        }
                                      }}
                                    />
                                  </div>
                                </FormControl>
                                <FormDescription>
                                  Total cost of acquisition in Ghana Cedis
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField
                            control={form.control}
                            name="purchase_order_number"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Purchase Order Number</FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter PO number" {...field} />
                                </FormControl>
                                <FormDescription>
                                  Reference number for the purchase
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="lease_id"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Lease ID</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="Enter lease ID" 
                                    {...field}
                                    disabled={form.watch("purchase_type") !== "lease"}
                                  />
                                </FormControl>
                                <FormDescription>
                                  Lease contract reference number
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Service Tab */}
                <TabsContent value="service">
                  <Card>
                    <CardContent className="pt-6 space-y-6">
                      <FormField
                        control={form.control}
                        name="has_service_contract"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel>Service Contract</FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={value => field.onChange(value === 'true')}
                                defaultValue={field.value ? 'true' : 'false'}
                                className="flex flex-row space-x-4"
                              >
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                  <FormControl>
                                    <RadioGroupItem value="true" />
                                  </FormControl>
                                  <FormLabel className="font-normal">
                                    Yes
                                  </FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                  <FormControl>
                                    <RadioGroupItem value="false" />
                                  </FormControl>
                                  <FormLabel className="font-normal">
                                    No
                                  </FormLabel>
                                </FormItem>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className={!form.watch("has_service_contract") ? "opacity-50 pointer-events-none" : ""}>
                        <FormField
                          control={form.control}
                          name="service_organization"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Service Organization</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field} 
                                  placeholder="Enter service provider name"
                                  disabled={!form.watch("has_service_contract")}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <Separator className="my-6" />

                        <div className="space-y-4">
                          <h3 className="text-sm font-medium">Service Types</h3>
                          <FormField
                            control={form.control}
                            name="service_types"
                            render={({ field }) => (
                              <FormItem>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {[
                                    { id: "breakdown", label: "Breakdown Repair" },
                                    { id: "maintenance", label: "Periodic Maintenance" },
                                    { id: "training", label: "Training" },
                                    { id: "supplies", label: "Supply of Consumables and Accessories" },
                                  ].map((item) => (
                                    <FormItem
                                      key={item.id}
                                      className="flex flex-row items-start space-x-3 space-y-0"
                                    >
                                      <FormControl>
                                        <Checkbox
                                          checked={field.value?.includes(item.id)}
                                          onCheckedChange={(checked) => {
                                            const currentValues = field.value || [];
                                            const newValues = checked
                                              ? [...currentValues, item.id]
                                              : currentValues.filter((value) => value !== item.id);
                                            field.onChange(newValues);
                                          }}
                                          disabled={!form.watch("has_service_contract")}
                                        />
                                      </FormControl>
                                      <FormLabel className="font-normal">
                                        {item.label}
                                      </FormLabel>
                                    </FormItem>
                                  ))}
                                </div>
                              </FormItem>
                            )}
                          />
                        </div>

                        <Separator className="my-6" />

                        <div className="space-y-4">
                          <h3 className="text-sm font-medium">Additional Information</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                              control={form.control}
                              name="contact_info"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Contact</FormLabel>
                                  <FormControl>
                                    <Input 
                                      {...field} 
                                      placeholder="Enter contact information"
                                      disabled={!form.watch("has_service_contract")}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="employee_number"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Employee Number</FormLabel>
                                  <FormControl>
                                    <Input 
                                      {...field} 
                                      placeholder="Enter employee number"
                                      disabled={!form.watch("has_service_contract")}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>

              <div className="flex justify-between mt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={tabValues.indexOf(activeTab) === 0}
                >
                  Previous
                </Button>
                
                {tabValues.indexOf(activeTab) === tabValues.length - 1 ? (
                  <Button
                    type="submit"
                    disabled={!isFormValid || isSubmitting}
                    title={!form.formState.isDirty ? "No changes made" : form.formState.errors ? "Please fix form errors" : ""}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      'Save Equipment'
                    )}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={handleNext}
                    disabled={tabValues.indexOf(activeTab) === tabValues.length - 1}
                  >
                    Next
                  </Button>
                )}
              </div>
              
              {/* Debug information - useful for troubleshooting form issues */}
              <div className="mt-6 p-4 border rounded bg-muted/20 text-xs">
                <div className="font-bold mb-2">Form State (Debug)</div>
                <div className="grid grid-cols-2 gap-2">
                  <div>Form Dirty: {form.formState.isDirty ? "Yes ✅" : "No ❌"}</div>
                  <div>Valid: {Object.keys(form.formState.errors).length === 0 ? "Yes ✅" : "No ❌"}</div>
                  <div>Submit Enabled: {(!isFormValid || isSubmitting) ? "No ❌" : "Yes ✅"}</div>
                  <div>Tab: {activeTab}</div>
                </div>
                {Object.keys(form.formState.errors).length > 0 && (
                  <div className="mt-2">
                    <div className="font-bold text-red-500">Errors:</div>
                    <ul className="list-disc pl-4">
                      {Object.entries(form.formState.errors).map(([field, error]) => (
                        <li key={field}>
                          {field}: {(error as any)?.message || "Invalid"}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showConfirmClose} onOpenChange={setShowConfirmClose}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard changes?</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes. Are you sure you want to close this form? All changes will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Continue editing</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setShowConfirmClose(false);
                onOpenChange(false);
                form.reset();
              }}
            >
              Discard changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
} 