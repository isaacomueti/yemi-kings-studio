import { useState, ReactNode } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Inbox,
  CalendarCheck,
  Mail,
  Image as ImageIcon,
  Type,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X,
  Lock,
  Camera,
} from "lucide-react";
import logoAsset from "@/assets/yk/logo.png.asset.json";

const navItems = [
  { href: "/admin", icon: LayoutDashboard, label: "Overview", exact: true },
  { href: "/admin/applications", icon: Inbox, label: "Enquiries" },
  { href: "/admin/bookings", icon: CalendarCheck, label: "Session Bookings" },
  { href: "/admin/emails", icon: Mail, label: "Emails" },
  { href: "/admin/media", icon: ImageIcon, label: "Media Library" },
  { href: "/admin/gallery", icon: ImageIcon, label: "Work / Gallery" },
  { href: "/admin/private-galleries", icon: Lock, label: "Private Galleries" },
  { href: "/admin/sessions", icon: Camera, label: "Studio Sessions" },
  { href: "/admin/page-hero", icon: Type, label: "Page Hero Texts" },
  { href: "/admin/settings", icon: SettingsIcon, label: "Settings" },
];

export function AdminLayout({ children }: { children?: ReactNode }) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? location.pathname === href : location.pathname.startsWith(href);

  const handleSignOut = async () => {
    await signOut();
    window.location.href = "/";
  };

  const SidebarNav = () => (
    <>
      <div className="h-16 flex items-center gap-3 px-6 border-b border-border">
        <img src={logoAsset.url} alt="Yemi Kings" className="h-9 w-auto object-contain invert" />
      </div>
      <nav className="flex-1 px-4 py-6 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
              isActive(item.href, item.exact)
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-border">
        <div className="px-3 py-2 mb-2">
          <p className="text-sm font-medium text-foreground truncate">{user?.email}</p>
          <p className="text-xs text-muted-foreground">Administrator</p>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start text-muted-foreground hover:text-foreground"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4 mr-3" /> Sign Out
        </Button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex">
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-card border-r border-border">
        <SidebarNav />
      </aside>

      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b border-border z-50 flex items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-display text-xl text-foreground">
          <img src={logoAsset.url} alt="" className="h-8 w-auto object-contain invert" />
        </Link>
        <button onClick={() => setOpen(!open)} className="p-2 text-foreground">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 z-40 bg-card pt-16 flex flex-col">
          <SidebarNav />
        </div>
      )}

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">{children ?? <Outlet />}</div>
      </main>
    </div>
  );
}
