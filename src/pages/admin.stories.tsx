import { Navigate } from "react-router-dom";

export default function AdminStoriesRedirect() {
  return <Navigate to="/admin/list_testimonial.php" replace/>;
}
