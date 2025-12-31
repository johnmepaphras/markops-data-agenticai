import { Navigate } from "react-router-dom";

const Index = () => {
  // Redirect to login page on initial load
  return <Navigate to="/login" replace />;
};

export default Index;
