import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Download, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface DepartmentSummaryData {
  departments: {
    id: number;
    name: string;
    total_equipment: number;
    operational_count: number;
    maintenance_count: number;
    value: number;
    equipment_age: number;
  }[];
  statusByDepartment: {
    department: string;
    operational: number;
    maintenance: number;
    broken: number;
  }[];
  valueDistribution: {
    name: string;
    value: number;
  }[];
}

export function DepartmentSummaryReport() {
  const navigate = useNavigate();
  const { data, isLoading } = useQuery<DepartmentSummaryData>({
    queryKey: ['department-summary-report'],
    queryFn: () => api.reports.preview('department-summary') as Promise<DepartmentSummaryData>
  });

  const handleExport = async () => {
    try {
      const blob = await api.reports.generateDepartment();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'department-summary.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export report:', error);
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/reports')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
          </Button>
          <h1 className="text-3xl font-bold">Department Summary Report</h1>
        </div>
        <Button onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export PDF
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Equipment Status by Department</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.statusByDepartment} layout="vertical">
                  <XAxis type="number" />
                  <YAxis dataKey="department" type="category" width={150} />
                  <Tooltip />
                  <Legend />
                  <Bar name="Operational" dataKey="operational" fill="hsl(142, 76%, 36%)" stackId="status" />
                  <Bar name="Maintenance" dataKey="maintenance" fill="hsl(48, 96%, 53%)" stackId="status" />
                  <Bar name="Broken" dataKey="broken" fill="hsl(0, 84%, 60%)" stackId="status" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Equipment Value Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.valueDistribution}
                    dataKey="value"
                    nameKey="name"
                    label
                  >
                    {data?.valueDistribution.map((_, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={`hsl(${index * 45}, 70%, 50%)`}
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
          <CardTitle>Department Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Department</TableHead>
                <TableHead>Total Equipment</TableHead>
                <TableHead>Operational</TableHead>
                <TableHead>In Maintenance</TableHead>
                <TableHead>Total Value</TableHead>
                <TableHead>Avg. Equipment Age</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.departments.map((dept) => (
                <TableRow key={dept.id}>
                  <TableCell className="font-medium">{dept.name}</TableCell>
                  <TableCell>{dept.total_equipment}</TableCell>
                  <TableCell>{dept.operational_count}</TableCell>
                  <TableCell>{dept.maintenance_count}</TableCell>
                  <TableCell>${dept.value.toLocaleString()}</TableCell>
                  <TableCell>
                    {typeof dept.equipment_age === 'number' ? 
                      dept.equipment_age.toFixed(1) : 
                      '0'
                    } years
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
} 