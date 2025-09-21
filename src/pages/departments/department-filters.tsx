import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface DepartmentFilters {
  search?: string;
}

interface DepartmentFiltersProps {
  filters: DepartmentFilters;
  onFilterChange: (filters: DepartmentFilters) => void;
}

export function DepartmentFilters({ filters, onFilterChange }: DepartmentFiltersProps) {
  return (
    <div className="flex gap-4">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Search departments..."
          className="pl-9"
          value={filters.search || ''}
          onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
        />
      </div>
    </div>
  );
} 