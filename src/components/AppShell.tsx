import { Link } from "@tanstack/react-router";
import { LogOut, BarChart3, Building2, FolderKanban, LayoutDashboard, ListChecks, PackageSearch } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { LoginScreen } from "@/components/LoginScreen";
import { isUnlocked, lock } from "@/lib/access-gate";
import logo from "@/assets/horien-logo.svg";
import { useOffersRealtime } from "@/lib/offers";
import { useCustomersRealtime } from "@/lib/customers";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/offerte", label: "Gestione Offerte", icon: ListChecks },
  { to: "/statistiche", label: "Statistiche", icon: BarChart3 },
  { to: "/clienti", label: "Clienti", icon: Building2 },
  { to: "/progetti", label: "Progetti", icon: FolderKanban },
  { to: "/codici-componenti", label: "Codici Componenti", icon: PackageSearch },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [access, setAccess] = useState<"checking" | "locked" | "open">("checking");
  useEffect(() => { setAccess(isUnlocked() ? "open" : "locked"); }, []);
  if (access === "checking") return <div className="min-h-screen bg-background" />;
  if (access === "locked") return <LoginScreen onSuccess={() => setAccess("open")} />;
  return <Shell onLogout={() => { lock(); setAccess("locked"); }}>{children}</Shell>;
}

function Shell({ children, onLogout }: { children: ReactNode; onLogout: () => void }) {
  useOffersRealtime();
  useCustomersRealtime();
  return (
    <div className="min-h-screen md:flex">
      <aside className="flex flex-col bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0">
        <div className="flex flex-col gap-3 border-b border-sidebar-border p-5">
          <div className="w-fit rounded-md bg-card px-3 py-2"><img src={logo} alt="Horien" className="h-7" /></div>
          <p className="text-xs font-bold tracking-[0.2em] text-sidebar-primary">HORIEN OFFER TRACKER</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto p-3 md:flex-col">
          {nav.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} activeOptions={{ exact: to === "/" }}
              className="flex items-center gap-3 whitespace-nowrap rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-sidebar-accent"
              activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary" }}>
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
        </nav>
        <div className="p-3 md:mt-auto md:border-t md:border-sidebar-border">
          <button type="button" onClick={onLogout} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-sidebar-accent">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
