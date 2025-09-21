import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ResponsiveContainer, PieChart } from "recharts";
import { Pie, Tooltip, Legend, Cell } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Download, ArrowLeft, FileSpreadsheet, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface EquipmentInventoryData {
  total: number;
  equipment: {
    id: number;
    tag_number: string;
    name: string;
    department: string;
    sub_unit?: string;
    status: string;
    manufacturer: string;
    purchase_date: string;
    purchase_cost: number;
  }[];
  statusDistribution: {
    name: string;
    value: number;
  }[];
  departmentDistribution: {
    name: string;
    value: number;
  }[];
}

export function EquipmentInventoryReport() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [exporting, setExporting] = useState<false | 'pdf' | 'csv' | 'excel'>(false);
  const ITEMS_PER_PAGE = 10;
  
  const { data, isLoading } = useQuery<EquipmentInventoryData>({
    queryKey: ['equipment-inventory-report'],
    queryFn: () => api.reports.preview('equipment-inventory') as Promise<EquipmentInventoryData>
  });

  const handleExportPDF = async () => {
    try {
      setExporting('pdf');
      const blob = await api.reports.generateInventory();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'equipment-inventory.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('PDF report downloaded successfully');
    } catch (error) {
      console.error('Failed to export PDF report:', error);
      toast.error('Failed to export PDF report');
    } finally {
      setExporting(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      setExporting('csv');
      const blob = await api.reports.generateInventoryCSV();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'equipment-inventory.csv';
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('CSV report downloaded successfully');
    } catch (error) {
      console.error('Failed to export CSV report:', error);
      toast.error('Failed to export CSV report');
    } finally {
      setExporting(false);
    }
  };

  const handleExportExcel = async () => {
    try {
      setExporting('excel');
      const blob = await api.reports.generateInventoryExcel();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'equipment-inventory.xlsx';
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Excel report downloaded successfully');
    } catch (error) {
      console.error('Failed to export Excel report:', error);
      toast.error('Failed to export Excel report');
    } finally {
      setExporting(false);
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  const totalPages = Math.ceil((data?.equipment.length || 0) / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const displayedEquipment = data?.equipment.slice(startIndex, startIndex + ITEMS_PER_PAGE) || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/reports')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
           
                     </Button>
          <h1 className="text-3xl font-bold">Equipment Inventory Report</h1>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExportPDF} disabled={exporting !== false}>
                {exporting === 'pdf' ? (
                  <span className="animate-spin mr-2">◌</span>
                ) : (
                  <Download className="h-4 w-4 mr-2" />
                )}
                PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportCSV} disabled={exporting !== false}>
                {exporting === 'csv' ? (
                  <span className="animate-spin mr-2">◌</span>
                ) : (
                  <FileText className="h-4 w-4 mr-2" />
                )}
                CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportExcel} disabled={exporting !== false}>
                {exporting === 'excel' ? (
                  <span className="animate-spin mr-2">◌</span>
                ) : (
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                )}
                Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.statusDistribution}
                    dataKey="value"
                    nameKey="name"
                    label
                  >
                    {data?.statusDistribution.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={
                          entry.name === 'operational' ? 'hsl(142, 76%, 36%)' :  // Green
                          entry.name === 'maintenance' ? 'hsl(48, 96%, 53%)' :   // Yellow
                          entry.name === 'broken' ? 'hsl(0, 84%, 60%)' :        // Red
                          'hsl(220, 13%, 91%)'                                  // Gray for unknown
                        }
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Department Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.departmentDistribution}
                    dataKey="value"
                    nameKey="name"
                    label
                  >
                    {data?.departmentDistribution.map((_, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={`hsl(${index * 45}, 70%, 50%)`}  // Different color for each department
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Equipment List</CardTitle>
            <p className="text-sm text-muted-foreground">
              Total: {data?.total || 0} equipment items
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tag Number</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Sub Unit</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Manufacturer</TableHead>
                <TableHead>Purchase Date</TableHead>
                <TableHead>Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayedEquipment.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.tag_number}</TableCell>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.department}</TableCell>
                  <TableCell>{item.sub_unit || '-'}</TableCell>
                  <TableCell>
                    <Badge 
                      className={
                        item.status === 'operational' ? 'bg-green-100 text-green-800 hover:bg-green-100' :
                        item.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100' :
                        item.status === 'broken' ? 'bg-red-100 text-red-800 hover:bg-red-100' :
                        'bg-gray-100 text-gray-800 hover:bg-gray-100'
                      }
                    >
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{item.manufacturer}</TableCell>
                  <TableCell>{item.purchase_date ? format(new Date(item.purchase_date), 'MM/dd/yyyy') : '-'}</TableCell>
                  <TableCell>${item.purchase_cost?.toLocaleString() || '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-4">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="text-sm">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 