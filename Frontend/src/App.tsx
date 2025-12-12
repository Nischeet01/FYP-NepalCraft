import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Routes, Route } from "react-router-dom";
import Navigation from "./components/Navigation";
import PrivateRoute from "./components/PrivateRoute";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Quiz from "./pages/Quiz";
import CoCreate from "./pages/CoCreate";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import Checkout from "./pages/Checkout";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import PasswordResetRequest from "./pages/PasswordResetRequest";
import PasswordResetConfirm from "./pages/PasswordResetConfirm";
import EmailVerification from "./pages/EmailVerification";
import TestRegistration from "./pages/TestRegistration";
import AddProduct from "./pages/AddProduct";
import MyProducts from "./pages/MyProducts";
import EditProduct from "./pages/EditProduct";
import RoleRoute from "./components/RoleRoute";
import Admin from "./pages/Admin";
import ArtisanDashboard from "./pages/ArtisanDashboard";
import CoCreateGallery from "./pages/CoCreateGallery";
import CoCreateDetail from "./pages/CoCreateDetail";
import ArtisanPublic from "./pages/ArtisanPublic";
// Removed AuthDebug overlay

function App() {
  return (
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/co-create" element={<CoCreate />} />
            <Route path="/cocreate-gallery" element={<CoCreateGallery />} />
            <Route path="/cocreate/:id" element={<CoCreateDetail />} />
            <Route path="/artisan/:username" element={<ArtisanPublic />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/cart" element={<Cart />} />
            
            {/* Authentication Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/test-registration" element={<TestRegistration />} />
            <Route path="/forgot-password" element={<PasswordResetRequest />} />
            <Route path="/reset-password/:uid/:token" element={<PasswordResetConfirm />} />
            <Route path="/verify-email/:uid/:token" element={<EmailVerification />} />
            
            {/* Protected Routes */}
            <Route path="/checkout" element={
              <PrivateRoute>
                <Checkout />
              </PrivateRoute>
            } />
            <Route path="/profile" element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            } />
            <Route path="/add-product" element={
              <PrivateRoute>
                <AddProduct />
              </PrivateRoute>
            } />
            <Route path="/my-products" element={
              <PrivateRoute>
                <MyProducts />
              </PrivateRoute>
            } />
            <Route path="/edit-product/:id" element={
              <PrivateRoute>
                <EditProduct />
              </PrivateRoute>
            } />

            {/* Role-guarded Routes */}
            <Route path="/admin" element={
              <RoleRoute requiredRole="admin">
                <Admin />
              </RoleRoute>
            } />
            <Route path="/dashboard" element={
              <RoleRoute allowedRoles={["artisan"]}>
                <ArtisanDashboard />
              </RoleRoute>
            } />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </TooltipProvider>
  );
}

export default App;
