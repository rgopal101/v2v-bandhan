import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import logoUrl from "@/assets/v2v-bandhan-logo.png";
import { adminResponse, clearAdminSession } from "@/lib/admin-api";
import { Button } from "@/components/ui/button";
import Swal from "sweetalert2";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      clearAdminSession();
      const { data } = await adminResponse<{token: string}>("/auth/login", { method: "POST", body: JSON.stringify({ username, password }) });
      if (!data.token) throw new Error("The admin service did not return a session.");
      sessionStorage.setItem("v2v_admin_token", data.token);
      await adminResponse("/auth/me");
      await Swal.fire({ icon: "success", title: "Welcome to V2V Bandhan", text: "Admin login successful", timer: 1300, showConfirmButton: false });
      navigate("/admin", { replace: true });
    } catch (err) { clearAdminSession(); Swal.fire({ icon: "error", title: "Login failed", text: err instanceof Error ? err.message : "Please check your credentials." }); }
    finally { setBusy(false); }
  }
  return <main className="admin-theme flex min-h-screen items-center justify-center bg-background px-4 py-12">
    <section className="w-full max-w-md rounded-lg border border-border bg-card p-8 shadow-elegant">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4"/> Back to website</Link>
      <img src={logoUrl} alt="V2V Bandhan" className="mx-auto mb-5 h-24 w-full object-contain" />
      <div className="mb-7 text-center"><div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-lg bg-primary text-primary-foreground"><ShieldCheck className="h-6 w-6"/></div><h1 className="font-display text-2xl font-bold">Admin Login</h1><p className="mt-1 text-sm text-muted-foreground">Sign in to manage V2V Bandhan</p></div>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-medium">Username or email<input required autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} className="mt-1.5 w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-ring" placeholder="Enter admin username" /></label>
        <label className="block text-sm font-medium">Password<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-1.5 w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-ring" placeholder="Enter password" /></label>
        <Button disabled={busy} className="w-full">{busy ? "Signing in…" : "Sign in to Admin"}</Button>
      </form>
      <p className="mt-6 text-center text-xs text-muted-foreground">Authorized administrators only</p>
    </section>
  </main>;
}
