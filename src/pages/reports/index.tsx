import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  Download, 
  Printer, 
  Activity, 
  PieChart, 
  Clock,
  AlertCircle,
  Eye,
  LayoutGrid,
  List,
  AlertTriangle,
  FileSpreadsheet
} from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { ResponsiveContainer, PieChart as ReChartsPie } from "recharts";
import { Pie, Tooltip, Legend } from "recharts";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

interface ReportType {
  title: string;
  description: string;
  icon: any;
  generate?: () => Promise<Blob>;
  generateCSV?: () => Promise<Blob>;
  generateExcel?: () => Promise<Blob>;
}

function ActivityIcon({ type }: { type: string }) {
  switch (type) {
    case 'maintenance':
      return <Activity className="h-4 w-4 text-blue-500" />;
    case 'warning':
      return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
    case 'error':
      return <AlertTriangle className="h-4 w-4 text-red-500" />;
    default:
      return <Clock className="h-4 w-4 text-muted-foreground" />;
  }
}

export function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState<ReportType | null>(null);
  const [previewData, setPreviewData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [exporting, setExporting] = useState<false | 'pdf' | 'csv' | 'excel'>(false);
  const navigate = useNavigate();

  const reports: ReportType[] = [
    {
      title: "Equipment Inventory",
      description: "Complete list of all equipment with details",
      icon: FileText,
      generate: api.reports.generateInventory,
      generateCSV: api.reports.generateInventoryCSV,
      generateExcel: api.reports.generateInventoryExcel,
    },
    {
      title: "Maintenance History",
      description: "Historical record of all maintenance activities",
      icon: FileText,
      generate: api.reports.generateMaintenance,
    },
    {
      title: "Department Summary",
      description: "Equipment distribution and status by department",
      icon: FileText,
      generate: api.reports.generateDepartment,
    },
    {
      title: "Warranty Status",
      description: "Equipment warranty information and expiry dates",
      icon: FileText,
      generate: api.reports.generateWarranty,
    },
    {
      title: "Recent Activities Log",
      description: "View system-wide activity history and trends",
      icon: Activity,
    },
    {
      title: "Status Analysis",
      description: "Comprehensive breakdown of equipment status with trends",
      icon: PieChart,
      generate: api.reports.generateStatusAnalysis,
      generateCSV: api.reports.generateStatusAnalysisCSV,
      generateExcel: api.reports.generateStatusAnalysisExcel,
    }
  ];

  const handleExportPDF = async (report: ReportType) => {
    if (!report.generate) {
      toast.error('PDF export not available for this report');
      return;
    }

    try {
      setExporting('pdf');
      const blob = await report.generate(); 
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${report.title.toLowerCase().replace(/\s+/g, '-')}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('PDF report downloaded successfully');
    } catch (error) {
      console.error('Failed to generate PDF report:', error);
      toast.error('Failed to generate PDF report');
    } finally {
      setExporting(false);
    }
  };

  const handleExportCSV = async (report: ReportType) => {
    if (!report.generateCSV) {
      toast.error('CSV export not available for this report');
      return;
    }

    try {
      setExporting('csv');
      const blob = await report.generateCSV();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${report.title.toLowerCase().replace(/\s+/g, '-')}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('CSV report downloaded successfully');
    } catch (error) {
      console.error('Failed to generate CSV report:', error);
      toast.error('Failed to generate CSV report');
    } finally {
      setExporting(false);
    }
  };

  const handleExportExcel = async (report: ReportType) => {
    if (!report.generateExcel) {
      toast.error('Excel export not available for this report');
      return;
    }

    try {
      setExporting('excel');
      const blob = await report.generateExcel();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${report.title.toLowerCase().replace(/\s+/g, '-')}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Excel report downloaded successfully');
    } catch (error) {
      console.error('Failed to generate Excel report:', error);
      toast.error('Failed to generate Excel report');
    } finally {
      setExporting(false);
    }
  };

  const handlePreview = async (report: ReportType) => {
    switch (report.title) {
      case "Equipment Inventory":
        navigate('/reports/equipment-inventory');
        return;
      case "Maintenance History":
        navigate('/reports/maintenance-history');
        return;
      case "Department Summary":
        navigate('/reports/department-summary');
        return;
      case "Warranty Status":
        navigate('/reports/warranty-status');
        return;
      case "Recent Activities Log":
        navigate('/reports/activities-log');
        return;
      case "Status Analysis":
        navigate('/reports/status-analysis');
        return;
      default:
        try {
          setIsLoading(true);
          setSelectedReport(report);
          const data = await api.reports.preview(report.title.toLowerCase().replace(/\s+/g, '-'));
          setPreviewData(data);
        } catch (error) {
          toast.error('Failed to load report preview');
        } finally {
          setIsLoading(false);
        }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Reports</h1>
        <ToggleGroup type="single" value={viewMode} onValueChange={(value) => value && setViewMode(value as 'grid' | 'list')}>
          <ToggleGroupItem value="grid" aria-label="Grid view">
            <LayoutGrid className="h-4 w-4" />
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label="List view">
            <List className="h-4 w-4" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => (
            <Card key={report.title} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <report.icon className="h-5 w-5" />
                  {report.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {report.description}
                </p>
                <div className="flex gap-2">
                  <Button 
                    variant="default" 
                    size="sm"
                    onClick={() => handlePreview(report)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </Button>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" disabled={!report.generate}>
                        <Download className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem 
                        onClick={() => handleExportPDF(report)} 
                        disabled={!report.generate || exporting !== false}
                      >
                        {exporting === 'pdf' ? (
                          <span className="animate-spin mr-2">◌</span>
                        ) : (
                          <Download className="h-4 w-4 mr-2" />
                        )}
                        PDF
                      </DropdownMenuItem>
                      
                      <DropdownMenuItem 
                        onClick={() => handleExportCSV(report)} 
                        disabled={!report.generateCSV || exporting !== false}
                      >
                        {exporting === 'csv' ? (
                          <span className="animate-spin mr-2">◌</span>
                        ) : (
                          <FileText className="h-4 w-4 mr-2" />
                        )}
                        CSV
                      </DropdownMenuItem>
                      
                      <DropdownMenuItem 
                        onClick={() => handleExportExcel(report)} 
                        disabled={!report.generateExcel || exporting !== false}
                      >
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
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {reports.map((report) => (
            <Card key={report.title} className="hover:shadow-md transition-shadow">
              <div className="flex items-center p-4">
                <div className="flex items-center flex-1">
                  <report.icon className="h-5 w-5 mr-4" />
                  <div>
                    <h3 className="font-medium">{report.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {report.description}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="default" 
                    size="sm"
                    onClick={() => handlePreview(report)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </Button>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" disabled={!report.generate}>
                        <Download className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem 
                        onClick={() => handleExportPDF(report)} 
                        disabled={!report.generate || exporting !== false}
                      >
                        {exporting === 'pdf' ? (
                          <span className="animate-spin mr-2">◌</span>
                        ) : (
                          <Download className="h-4 w-4 mr-2" />
                        )}
                        PDF
                      </DropdownMenuItem>
                      
                      <DropdownMenuItem 
                        onClick={() => handleExportCSV(report)} 
                        disabled={!report.generateCSV || exporting !== false}
                      >
                        {exporting === 'csv' ? (
                          <span className="animate-spin mr-2">◌</span>
                        ) : (
                          <FileText className="h-4 w-4 mr-2" />
                        )}
                        CSV
                      </DropdownMenuItem>
                      
                      <DropdownMenuItem 
                        onClick={() => handleExportExcel(report)} 
                        disabled={!report.generateExcel || exporting !== false}
                      >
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
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!selectedReport} onOpenChange={() => setSelectedReport(null)}>
        <DialogContent className="max-w-4xl h-[80vh]">
          <DialogHeader>
            <DialogTitle>{selectedReport?.title}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-full">
            {isLoading ? (
              <div className="flex items-center justify-center h-40">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <ReportPreview data={previewData} type={selectedReport?.title.toLowerCase()} />
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ReportPreview({ data, type }: { data: any; type: string | undefined }) {
  if (!type) return null;

  switch (type.toLowerCase()) {
    case 'equipment inventory':
      return (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium">Total Equipment: {data?.total || 0}</h3>
              <p className="text-sm text-muted-foreground">
                Generated on {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>
          
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tag Number</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Manufacturer</TableHead>
                <TableHead>Purchase Date</TableHead>
                <TableHead>Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.equipment?.map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.tag_number}</TableCell>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.department}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      item.status === 'operational' ? 'bg-green-100 text-green-700' :
                      item.status === 'maintenance' ? 'bg-yellow-100 text-yellow-700' :
                      item.status === 'broken' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {item.status}
                    </span>
                  </TableCell>
                  <TableCell>{item.manufacturer}</TableCell>
                  <TableCell>{item.purchase_date ? new Date(item.purchase_date).toLocaleDateString() : '-'}</TableCell>
                  <TableCell>${item.purchase_cost?.toLocaleString() || '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Status Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data?.statusDistribution}
                        dataKey="value"
                        nameKey="name"
                        label
                      />
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Department Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data?.departmentDistribution}
                        dataKey="value"
                        nameKey="name"
                        label
                      />
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      );

    case 'recent activities log':
      return (
        <div className="space-y-4">
          {data?.activities?.map((activity: any) => (
            <div key={activity.id} className="flex items-start gap-4 p-4 border rounded-lg">
              <ActivityIcon type={activity.type} />
              <div>
                <p className="font-medium">{activity.description}</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(activity.date).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      );

    case 'status analysis':
      return (
        <div className="space-y-8">
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.statusBreakdown}
                  dataKey="value"
                  nameKey="name"
                  label
                />
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-4">
            {data?.trends?.map((trend: any) => (
              <div key={trend.status} className="p-4 border rounded-lg">
                <h3 className="font-medium">{trend.status}</h3>
                <p className="text-sm text-muted-foreground">
                  Average duration: {trend.averageDuration} days
                </p>
              </div>
            ))}
          </div>
        </div>
      );

    // Add more preview types as needed
    default:
      return <pre className="p-4 bg-muted rounded-lg">{JSON.stringify(data, null, 2)}</pre>;
  }
} 