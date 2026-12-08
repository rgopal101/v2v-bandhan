import { NavLink, Link, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, Crown, Heart, MessageSquare, ChevronLeft, LogOut, Database } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const items = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/profiles", label: "Profiles", icon: Users },
  { to: "/admin/memberships", label: "Memberships", icon: Crown },
  { to: "/admin/stories", label: "Success Stories", icon: Heart },
  { to: "/admin/inquiries", label: "Inquiries", icon: MessageSquare },
  { to: "/admin/data", label: "Database Manager", icon: Database },
];

function AdminLayout() {
  const navigate = useNavigate();
  const logout = () => { sessionStorage.removeItem("v2v_admin_token"); sessionStorage.removeItem("v2v_admin_user"); navigate("/admin/login", { replace: true }); };
  return (
    <div className="min-h-screen bg-muted/30">
      <div className="grid lg:grid-cols-[260px_1fr] min-h-screen">
        <aside className="border-r border-border bg-sidebar text-sidebar-foreground p-5 hidden lg:block">
          <Link to="/" className="flex items-center gap-2 mb-8">
            <ChevronLeft className="h-4 w-4" />
            <span className="font-display font-bold">V2V Bandhan</span>
          </Link>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2 px-3">Admin</div>
          <nav className="space-y-1">
            {items.map((i) => (
              <NavLink
                key={i.to}
                to={i.to}
                end={i.end}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-sidebar-accent",
                    isActive && "gradient-rose text-primary-foreground hover:opacity-95",
                  )
                }
              >
                <i.icon className="h-4 w-4" /> {i.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <div className="min-w-0 p-6 md:p-10">
          <div className="mb-6 flex items-center justify-between gap-4">
            <Link to="/" className="text-sm font-semibold text-primary lg:invisible">V2V Bandhan</Link>
            <Button onClick={logout} variant="outline"><LogOut className="h-4 w-4"/> Logout</Button>
          </div>
          <nav aria-label="Admin navigation" className="mb-6 flex flex-wrap gap-2 lg:hidden">
            {items.map((item) => (
              <Button key={item.to} variant="outline" size="sm" asChild>
                <NavLink to={item.to} end={item.end} className={({ isActive }) => cn(isActive && "bg-primary text-primary-foreground")}>
                  <item.icon className="h-4 w-4" />{item.label}
                </NavLink>
              </Button>
            ))}
          </nav>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;
