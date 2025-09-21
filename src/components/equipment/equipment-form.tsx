import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const equipmentSchema = z.object({
  name: z.string().min(2),
  manufacturer: z.string().min(2),
  countryOfOrigin: z.string(),
  yearOfManufacture: z.string(),
  tagNumber: z.string(),
  owner: z.string(),
  maintainedBy: z.string(),
  warrantyInfo: z.string(),
  unit: z.string(),
  subUnit: z.string(),
  model: z.string(),
  mfgNumber: z.string(),
  serialNumber: z.string(),
  purchaseType: z.string(),
  purchaseDate: z.string(),
  purchaseOrderNumber: z.string(),
  purchaseCost: z.string(),
  leaseId: z.string().optional(),
  serviceContract: z.boolean(),
  serviceOrganization: z.string().optional(),
  serviceType: z.array(z.string()),
  contactInfo: z.string().optional(),
  employeeNumber: z.string().optional(),
});

export function EquipmentForm() {
  const form = useForm<z.infer<typeof equipmentSchema>>({
    resolver: zodResolver(equipmentSchema),
    defaultValues: {
      serviceType: [],
    },
  });

  function onSubmit(values: z.infer<typeof equipmentSchema>) {
    console.log(values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Equipment Name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="manufacturer"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Manufacturer</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Add more form fields following the same pattern */}
        </div>

        <Button type="submit">Save Equipment</Button>
      </form>
    </Form>
  );
} 