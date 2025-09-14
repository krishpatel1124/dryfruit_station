import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerDashboard from './pages/CustomerDashboard';
import SupplierDashboard from './pages/SupplierDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminOrders from './pages/AdminOrders';
import AdminCustomers from './pages/AdminCustomers';
import AdminProducts from './pages/AdminProducts';
import AdminCategories from './pages/AdminCategories';
import CustomerBills from './pages/CustomerBills';
import AdminBills from './pages/AdminBills';
import SupplierBills from './pages/SupplierBills';
import BillDetails from './pages/BillDetails';
import Profile from './pages/Profile';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/customer" element={<CustomerDashboard />} />
            <Route path="/customer/products" element={<CustomerDashboard />} />
            <Route path="/customer/cart" element={<CustomerDashboard />} />
            <Route path="/customer/orders" element={<CustomerDashboard />} />
            <Route path="/customer/bills" element={<CustomerBills />} />
            <Route path="/customer/bill/:id" element={<BillDetails />} />
            <Route path="/supplier" element={<SupplierDashboard />} />
            <Route path="/supplier/orders" element={<SupplierDashboard />} />
            <Route path="/supplier/products" element={<SupplierDashboard />} />
            <Route path="/supplier/bills" element={<SupplierBills />} />
            <Route path="/supplier/bill/:id" element={<BillDetails />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/admin/customers" element={<AdminCustomers />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/categories" element={<AdminCategories />} />
            <Route path="/admin/bills" element={<AdminBills />} />
            <Route path="/admin/bill/:id" element={<BillDetails />} />
            <Route path="/" element={<Login />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
