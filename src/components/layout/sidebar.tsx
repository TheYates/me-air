import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  Building2,
  FileText,
  Settings,
  AlertCircle,
  Calendar,
} from "lucide-react";
import { NavLink } from "./nav-link";

interface SidebarProps {
  isOpen: boolean;
}

export function Sidebar({ isOpen }: SidebarProps) {
  return (
    <aside
      className={cn(
        "h-screen border-r bg-background transition-all duration-300 sticky top-0",
        isOpen ? "w-64" : "w-20"
      )}
    >
      <div className={cn(
        "h-16 border-b flex items-center gap-4 px-4",
        isOpen ? "justify-start" : "justify-center"
      )}>
        <div className="w-8 h-8 rounded-full bg-primary" />
        {isOpen && (
          <span className="font-semibold text-lg">
            Equip
          </span>
        )}
      </div>
      <nav className="flex flex-col gap-1 p-4 pt-4">
        <NavLink href="/dashboard" icon={LayoutDashboard} isOpen={isOpen}>
          Dashboard
        </NavLink>
        <NavLink href="/equipment" icon={Package} isOpen={isOpen}>
          Equipment
        </NavLink>
        <NavLink href="/departments" icon={Building2} isOpen={isOpen}>
          Departments
        </NavLink>
        <NavLink href="/maintenance" icon={AlertCircle} isOpen={isOpen}>
          Maintenance
        </NavLink>
        <NavLink href="/reports" icon={FileText} isOpen={isOpen}>
          Reports
        </NavLink>
      
        <NavLink href="/settings" icon={Settings} isOpen={isOpen}>
          Settings
        </NavLink>
      </nav>
    </aside>
  );
} 