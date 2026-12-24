import { Navigate } from "react-router-dom";

export default function AdminProfilesRedirect() {
  return <Navigate to="/admin/members_list.php" replace/>;
}
