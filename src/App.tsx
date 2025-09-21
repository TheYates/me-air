import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "./components/layout/dashboard-layout";
import { DashboardPage } from "./pages/dashboard";
import { EquipmentPage } from "./pages/equipment";
import { DepartmentsPage } from "./pages/departments";
import { MaintenancePage } from "./pages/maintenance";
import { SettingsPage } from "./pages/settings";
import { DepartmentDetails } from "@/pages/departments/[id]";
import EquipmentDetailsPage from "./pages/equipment/[id]";
import { ReportsPage } from "./pages/reports";
import { EquipmentInventoryReport } from "./pages/reports/equipment-inventory";
import { MaintenanceHistoryReport } from "./pages/reports/maintenance-history";
import { DepartmentSummaryReport } from "./pages/reports/department-summary";
import { WarrantyStatusReport } from "./pages/reports/warranty-status";
import { ActivitiesLogReport } from "./pages/reports/activities-log";
import StatusAnalysisReport from "./pages/reports/status-analysis";
import { ModeToggle } from "./components/ui/mode-toggle";
import { ThemeProvider } from "./components/ui/theme-provider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="ui-theme">
      <QueryClientProvider client={queryClient}>
        <Router>
          <DashboardLayout>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/equipment" element={<EquipmentPage />} />
              <Route path="/departments" element={<DepartmentsPage />} />
              <Route path="/departments/:id" element={<DepartmentDetails />} />
              <Route path="/maintenance" element={<MaintenancePage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/equipment/:id" element={<EquipmentDetailsPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/reports/equipment-inventory" element={<EquipmentInventoryReport />} />
              <Route path="/reports/maintenance-history" element={<MaintenanceHistoryReport />} />
              <Route path="/reports/department-summary" element={<DepartmentSummaryReport />} />
              <Route path="/reports/warranty-status" element={<WarrantyStatusReport />} />
              <Route path="/reports/activities-log" element={<ActivitiesLogReport />} />
              <Route path="/reports/status-analysis" element={<StatusAnalysisReport />} />
            </Routes>
          </DashboardLayout>
        </Router>
        <Toaster position="top-right" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;