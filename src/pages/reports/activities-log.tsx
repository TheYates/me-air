import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Download, ArrowLeft, Activity, AlertTriangle, Clock, Search, Filter, FileSpreadsheet, FileText, Building } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface ActivityLogData {
  activities: {
    id: number;
    type: 'maintenance' | 'warning' | 'error' | 'info';
    description: string;
    date: string;
    equipment_name?: string;
    department?: string;
  }[];
  typeDistribution: {
    type: string;
    count: number;
  }[];
  recentTrends: {
    date: string;
    count: number;
  }[];
  total?: number;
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

export function ActivitiesLogReport() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [exporting, setExporting] = useState<false | 'pdf' | 'csv' | 'excel'>(false);
  const ITEMS_PER_PAGE = 10;

  const { data, isLoading, refetch } = useQuery<ActivityLogData>({
    queryKey: ['activities-log-report', currentPage, searchQuery, filterType, dateRange],
    queryFn: () => api.reports.preview('activities-log', {
      page: currentPage,
      limit: ITEMS_PER_PAGE,
      search: searchQuery || undefined,
      type: filterType !== "all" ? filterType : undefined,
      dateRange: dateRange !== "all" ? dateRange : undefined
    })
  });

  const handleExportPDF = async () => {
    try {
      setExporting('pdf');
      const blob = await api.reports.generateActivities();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'activities-log.pdf';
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
      const blob = await api.reports.generateActivities();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'activities-log.csv';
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
      const blob = await api.reports.generateActivities();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'activities-log.xlsx';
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

  const handleSearch = () => {
    setCurrentPage(1);
    refetch();
  };

  if (isLoading) return <div>Loading...</div>;

  const totalPages = Math.ceil((data?.total || 0) / ITEMS_PER_PAGE);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/reports')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
          </Button>
          <h1 className="text-3xl font-bold">Activities Log</h1>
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

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="search">Search</Label>
              <div className="flex gap-2">
                <Input
                  id="search"
                  placeholder="Search activities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <Button size="icon" onClick={handleSearch}>
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select
                value={filterType}
                onValueChange={(value) => {
                  setFilterType(value);
                  setCurrentPage(1);
                  refetch();
                }}
              >
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                  <SelectItem value="info">Information</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="dateRange">Date Range</Label>
              <Select
                value={dateRange}
                onValueChange={(value) => {
                  setDateRange(value);
                  setCurrentPage(1);
                  refetch();
                }}
              >
                <SelectTrigger id="dateRange">
                  <SelectValue placeholder="Select date range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="year">This Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Activity Type Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.typeDistribution}>
                  <XAxis dataKey="type" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.recentTrends}>
                  <XAxis dataKey="date" />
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
          <div className="flex justify-between items-center">
            <CardTitle>Activity List</CardTitle>
            <p className="text-sm text-muted-foreground">
              {data?.total 
                ? `Showing ${((currentPage - 1) * ITEMS_PER_PAGE) + 1} to ${Math.min(currentPage * ITEMS_PER_PAGE, data.total)} of ${data.total} activities`
                : 'No activities found'}
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data?.activities && data.activities.length > 0 ? (
              data.activities.map((activity) => (
                <Card key={activity.id}>
                  <CardContent className="flex items-start gap-4 py-4">
                    <div className="min-w-[32px] pt-1">
                      <ActivityIcon type={activity.type} />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{activity.description}</p>
                      <div className="flex flex-wrap gap-2 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Filter className="h-3 w-3" />
                          Type: {activity.type.charAt(0).toUpperCase() + activity.type.slice(1)}
                        </span>
                        {activity.equipment_name && (
                          <span className="flex items-center gap-1">
                            <Activity className="h-3 w-3" />
                            Equipment: {activity.equipment_name}
                          </span>
                        )}
                        {activity.department && (
                          <span className="flex items-center gap-1">
                            <Building className="h-3 w-3" />
                            Department: {activity.department}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Date: {format(new Date(activity.date), 'MMM d, yyyy h:mm a')}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-10 text-muted-foreground">
                No activities found matching your filters.
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <Pagination className="mt-6">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious 
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
                
                {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                  const pageNumber = i + 1;
                  return (
                    <PaginationItem key={i}>
                      <PaginationLink
                        onClick={() => setCurrentPage(pageNumber)}
                        isActive={currentPage === pageNumber}
                      >
                        {pageNumber}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}
                
                {totalPages > 5 && currentPage < totalPages - 2 && (
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                )}
                
                {totalPages > 5 && (
                  <PaginationItem>
                    <PaginationLink
                      onClick={() => setCurrentPage(totalPages)}
                      isActive={currentPage === totalPages}
                    >
                      {totalPages}
                    </PaginationLink>
                  </PaginationItem>
                )}
                
                <PaginationItem>
                  <PaginationNext 
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 