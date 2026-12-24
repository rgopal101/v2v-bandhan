import { createContext, useContext, useEffect, useState } from "react";
import type { ReactElement } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { adminResponse, AdminApiError, getAdminToken } from "@/lib/admin-api";
import { Button } from "@/components/ui/button";
import { AdminLoader } from "@/components/admin/admin-loader";

export type AdminUser = { id: number; full_name?: string; name?: string; email?: string; mobile?: string; emp_code?: string; role?: string };
const AdminUserContext = createContext<AdminUser | null>(null);
export function useAdminUser() { return useContext(AdminUserContext); }

export default function AdminGate({ children }: { children: ReactElement }) {
  const location = useLocation();
  const [state, setState] = useState<"checking" | "allowed" | "denied" | "error">("checking");
  const [message, setMessage] = useState("");
  const [revision, setRevision] = useState(0);
  const [user, setUser] = useState<AdminUser | null>(null);
  useEffect(() => {
    if (!getAdminToken()) { setState("denied"); return; }
    let cancelled = false;
    setState("checking");
    const expired = () => setState("denied");
    window.addEventListener("admin-session-expired", expired);
    adminResponse<AdminUser>("/auth/me").then(({ data }) => { if (!cancelled) { setUser(data); setState("allowed"); } }).catch(e => {
      if (cancelled) return;
      if (e instanceof AdminApiError && [401, 403].includes(e.status)) setState("denied");
      else { setMessage(e instanceof Error ? e.message : "Admin service unavailable"); setState("error"); }
    });
    return () => { cancelled = true; window.removeEventListener("admin-session-expired", expired); };
  }, [revision]);
  if (state === "denied") return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  if (state === "checking") return <main className="admin-theme grid min-h-screen place-items-center bg-background p-6"><AdminLoader label="Checking your session…"/></main>;
  if (state === "error") return <main className="grid min-h-screen place-items-center bg-background p-6"><div className="space-y-4"><p role="alert">{message}</p><Button onClick={() => setRevision(v => v + 1)}>Retry</Button></div></main>;
  return <AdminUserContext.Provider value={user}>{children}</AdminUserContext.Provider>;
}