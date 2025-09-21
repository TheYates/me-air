import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Download, ArrowLeft, FileSpreadsheet, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { StatusAnalysisData } from "@/types/reports";
import { useState } from "react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

export function StatusAnalysisReport() {
  const navigate = useNavigate();
  const [exporting, setExporting] = useState<false | 'pdf' | 'csv' | 'excel'>(false);

  const { data, isLoading } = useQuery<StatusAnalysisData>({
    queryKey: ['status-analysis-report'],
    queryFn: () => api.reports.preview('status-analysis')
  });

  const handleExportPDF = async () => {
    try {
      setExporting('pdf');
      const blob = await api.reports.generateStatusAnalysis();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'status-analysis.pdf';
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
      const blob = await api.reports.generateStatusAnalysisCSV();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'status-analysis.csv';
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
      const blob = await api.reports.generateStatusAnalysisExcel();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'status-analysis.xlsx';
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

  const statusColors = [
    'hsl(142, 76%, 36%)', // Green for operational
    'hsl(48, 96%, 53%)',   // Yellow for maintenance
    'hsl(0, 84%, 60%)',    // Red for broken/error
    'hsl(262, 83%, 58%)',  // Purple for other statuses
    'hsl(221, 83%, 53%)',  // Blue for even more statuses
  ];

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/reports')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
          </Button>
          <h1 className="text-3xl font-bold">Status Analysis Report</h1>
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
            <CardTitle>Current Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.statusBreakdown}
                    dataKey="value"
                    nameKey="name"
                    label
                  >
                    {data?.statusBreakdown.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={statusColors[index % statusColors.length]} 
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
            <CardTitle>Status Changes Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.statusChangeHistory}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Status Duration Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>Average Duration (Days)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.trends.map((item, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      item.status === 'operational' ? 'bg-green-100 text-green-700' :
                      item.status === 'maintenance' ? 'bg-yellow-100 text-yellow-700' :
                      item.status === 'broken' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {item.status}
                    </span>
                  </TableCell>
                  <TableCell>{item.averageDuration}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Most Frequent Status Changes</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>From Status</TableHead>
                <TableHead>To Status</TableHead>
                <TableHead>Frequency</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.frequentChanges.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      item.from === 'operational' ? 'bg-green-100 text-green-700' :
                      item.from === 'maintenance' ? 'bg-yellow-100 text-yellow-700' :
                      item.from === 'broken' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {item.from}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      item.to === 'operational' ? 'bg-green-100 text-green-700' :
                      item.to === 'maintenance' ? 'bg-yellow-100 text-yellow-700' :
                      item.to === 'broken' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {item.to}
                    </span>
                  </TableCell>
                  <TableCell>{item.count}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default StatusAnalysisReport; 