import { Navigate } from "react-router-dom";

export default function AdminMembershipsRedirect() {
  return <Navigate to="/admin/membership_list.php" replace/>;
}
