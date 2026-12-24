import { Navigate } from "react-router-dom";

export default function AdminStoriesRedirect() {
  return <Navigate to="/admin/testimonials" replace/>;
}
