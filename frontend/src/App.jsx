import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Public pages
import Home from './pages/Home';
import { GentsWear, LadiesWear } from './pages/CategoryPages';
import ProductDetails from './pages/ProductDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AboutUs from './pages/AboutUs';
import Services from './pages/Services';
import ContactUs from './pages/ContactUs';

// Customer pages
import CartPage from './pages/CartPage';
import Checkout from './pages/Checkout';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentFailure from './pages/PaymentFailure';
import MyOrders from './pages/MyOrders';
import MyPayments from './pages/MyPayments';
import Account from './pages/Account';
import SubmitFeedback from './pages/SubmitFeedback';

// Admin pages
import AddCategory from './pages/AddCategory';
import AddItem from './pages/AddItem';
import AddQuantity from './pages/AddQuantity';
import ViewOrders from './pages/ViewOrders';
import ViewPayments from './pages/ViewPayments';
import Reports from './pages/Reports';
import ViewFeedbacks from './pages/ViewFeedbacks';

// Super Admin pages
import UserManagement from './pages/UserManagement';
import RoleManagement from './pages/RoleManagement';
import UserRoleAssignment from './pages/UserRoleAssignment';

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <Layout>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Home />} />
              <Route path="/gents-wear" element={<GentsWear />} />
              <Route path="/ladies-wear" element={<LadiesWear />} />
              <Route path="/products/:id" element={<ProductDetails />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/about-us" element={<AboutUs />} />
              <Route path="/services" element={<Services />} />
              <Route path="/contact-us" element={<ContactUs />} />

              {/* Customer routes */}
              <Route path="/cart" element={
                <ProtectedRoute allowedRoles={['Customer', 'Admin', 'SuperAdmin']}>
                  <CartPage />
                </ProtectedRoute>
              } />
              <Route path="/checkout" element={
                <ProtectedRoute allowedRoles={['Customer']}>
                  <Checkout />
                </ProtectedRoute>
              } />
              <Route path="/customer/payment-success" element={
                <ProtectedRoute allowedRoles={['Customer']}>
                  <PaymentSuccess />
                </ProtectedRoute>
              } />
              <Route path="/customer/payment-failure" element={
                <ProtectedRoute allowedRoles={['Customer']}>
                  <PaymentFailure />
                </ProtectedRoute>
              } />
              <Route path="/customer/orders" element={
                <ProtectedRoute allowedRoles={['Customer']}>
                  <MyOrders />
                </ProtectedRoute>
              } />
              <Route path="/customer/payments" element={
                <ProtectedRoute allowedRoles={['Customer']}>
                  <MyPayments />
                </ProtectedRoute>
              } />
              <Route path="/customer/profile" element={
                <ProtectedRoute allowedRoles={['Customer', 'Admin', 'SuperAdmin']}>
                  <Account />
                </ProtectedRoute>
              } />
              <Route path="/customer/feedback" element={
                <ProtectedRoute allowedRoles={['Customer']}>
                  <SubmitFeedback />
                </ProtectedRoute>
              } />

              {/* Admin routes */}
              <Route path="/admin/categories" element={
                <ProtectedRoute allowedRoles={['Admin', 'SuperAdmin']}>
                  <AddCategory />
                </ProtectedRoute>
              } />
              <Route path="/admin/items" element={
                <ProtectedRoute allowedRoles={['Admin', 'SuperAdmin']}>
                  <AddItem />
                </ProtectedRoute>
              } />
              <Route path="/admin/quantity" element={
                <ProtectedRoute allowedRoles={['Admin', 'SuperAdmin']}>
                  <AddQuantity />
                </ProtectedRoute>
              } />
              <Route path="/admin/orders" element={
                <ProtectedRoute allowedRoles={['Admin', 'SuperAdmin']}>
                  <ViewOrders />
                </ProtectedRoute>
              } />
              <Route path="/admin/payments" element={
                <ProtectedRoute allowedRoles={['Admin', 'SuperAdmin']}>
                  <ViewPayments />
                </ProtectedRoute>
              } />
              <Route path="/admin/reports" element={
                <ProtectedRoute allowedRoles={['Admin', 'SuperAdmin']}>
                  <Reports />
                </ProtectedRoute>
              } />
              <Route path="/admin/feedbacks" element={
                <ProtectedRoute allowedRoles={['Admin', 'SuperAdmin']}>
                  <ViewFeedbacks />
                </ProtectedRoute>
              } />

              {/* Super Admin routes */}
              <Route path="/superadmin/users" element={
                <ProtectedRoute allowedRoles={['SuperAdmin']}>
                  <UserManagement />
                </ProtectedRoute>
              } />
              <Route path="/superadmin/roles" element={
                <ProtectedRoute allowedRoles={['SuperAdmin']}>
                  <RoleManagement />
                </ProtectedRoute>
              } />
              <Route path="/superadmin/user-roles" element={
                <ProtectedRoute allowedRoles={['SuperAdmin']}>
                  <UserRoleAssignment />
                </ProtectedRoute>
              } />

              {/* Redirect triggers for defaults */}
              <Route path="/customer" element={<Navigate to="/customer/profile" replace />} />
              <Route path="/admin" element={<Navigate to="/admin/reports" replace />} />
              <Route path="/superadmin" element={<Navigate to="/superadmin/users" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
