import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { lazy } from "react";

import Layout from "./components/Layout";
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Category = lazy(() => import("./pages/category/Category"));
const Login = lazy(() => import("./pages/Login"));
const SupplierPage = lazy(() => import("./pages/supplier/Supplier"));
const ProductPage = lazy(() => import("./pages/Product"));
const UserPage = lazy(() => import("./pages/User"));
const OrderPage = lazy(() => import("./pages/Order"));
const Profile = lazy(() => import("./pages/Profile"));
// ProtectedRoute to check for token
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem("token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const App = () => {
  return (
    <BrowserRouter>
      
        <Routes>
          {/* Public route */}
          <Route path="/login" element={<Login />} />

          {/* Protected layout routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
            {/* Dashboard */}
            <Route index element={<Dashboard />} />

            {/* Categories */}
            <Route path="categories" element={<Category />} />
            <Route path="supplier" element={<SupplierPage />} />
            <Route path="products" element={<ProductPage />} />
            <Route path="user" element={<UserPage />} />
            <Route path="order" element={<OrderPage />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Redirect unknown paths */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    </BrowserRouter>
  );
};

export default App;
