import { Navigate, useSearchParams } from "react-router-dom";
import { legacyAdminDestination } from "@/lib/admin-pages";

// Old database-manager bookmarks now land on the dedicated module page.
export default function AdminDataRedirect() {
  const [searchParams] = useSearchParams();
  const table = searchParams.get("table") || "";
  const view = searchParams.get("view") || "";
  const destination = legacyAdminDestination(table, view);
  return <Navigate to={destination || "/admin"} replace/>;
}
