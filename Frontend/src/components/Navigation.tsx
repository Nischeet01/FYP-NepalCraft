import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ShoppingBag, User, LogOut, Settings, Package, Plus, Sparkles, Grid3X3, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { usePendingRequests } from "@/hooks/use-pending-requests";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navigation = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { cart, itemCount } = useCart();
  const { user, logout, isAdmin, isArtisan, isCustomer } = useAuth();
  const { pendingCount } = usePendingRequests();


  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'Quiz', path: '/quiz' },
    { name: 'Co-Create', path: '/co-create' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleGetStarted = () => {
    if (user) {
      if (isAdmin()) {
        navigate('/admin');
      } else if (isArtisan()) {
        navigate('/dashboard');
      } else {
        navigate('/profile');
      }
    } else {
      navigate('/login');
    }
  };

  const getButtonText = () => {
    if (!user) return 'Get Started';
    if (isAdmin()) return 'Admin Panel';
    if (isArtisan()) return 'My Requests';
    return user.username;
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <nav className="bg-background/95 backdrop-blur-sm border-b border-border sticky top-0 z-50">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <h1 className="text-2xl font-playfair font-semibold text-primary nepal-text-balance">
              NepalCraft
            </h1>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className={`text-sm font-medium transition-colors duration-200 ${
                  isActive(item.path)
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-muted-foreground hover:text-primary'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/cart" className="relative">
              <Button variant="ghost" size="sm" aria-label="Open cart">
                <ShoppingBag className="h-4 w-4" />
              </Button>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full px-1.5 py-0.5 leading-none">
                  {itemCount}
                </span>
              )}
            </Link>
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="default" size="sm" className="nepal-gradient">
                    <User className="h-4 w-4 mr-2" />
                    {getButtonText()}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => navigate('/profile')}>
                    <User className="h-4 w-4 mr-2" />
                    Profile
                  </DropdownMenuItem>
                  {isArtisan() && (
                    <>
                      <DropdownMenuItem onClick={() => navigate('/add-product')} className="text-primary focus:text-primary">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Product
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate('/my-products')}>
                        <Grid3X3 className="h-4 w-4 mr-2" />
                        My Products
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate('/dashboard')} className="relative">
                        <Bell className="h-4 w-4 mr-2" />
                        Requests
                        {pendingCount > 0 && (
                          <span className="absolute right-2 bg-red-600 text-white text-xs rounded-full px-1.5 py-0.5 leading-none min-w-[1.25rem] text-center">
                            {pendingCount > 99 ? '99+' : pendingCount}
                          </span>
                        )}
                      </DropdownMenuItem>
                    </>
                  )}
                  {isAdmin() && (
                    <DropdownMenuItem onClick={() => navigate('/admin')}>
                      <Settings className="h-4 w-4 mr-2" />
                      Admin Panel
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="default" size="sm" className="nepal-gradient" onClick={handleGetStarted}>
                Get Started
              </Button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col space-y-3">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                    isActive(item.path)
                      ? 'text-primary bg-muted rounded-md'
                      : 'text-muted-foreground hover:text-primary'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <div className="flex items-center space-x-3 pt-3 border-t border-border">
                {/* Cart Button */}
                <Link to="/cart" className="flex-1 relative" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button variant="ghost" size="sm" className="w-full justify-center">
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    Cart
                    {itemCount > 0 && (
                      <span className="absolute -top-2 right-4 bg-red-600 text-white text-xs rounded-full px-2">
                        {itemCount}
                      </span>
                    )}
                  </Button>
                </Link>

                {user ? (
                  <div className="flex-1 space-y-2">
                    <Button 
                      variant="default" 
                      size="sm" 
                      className="w-full nepal-gradient"
                      onClick={() => {
                        navigate('/profile');
                        setIsMobileMenuOpen(false);
                      }}
                    >
                      <User className="h-4 w-4 mr-2" />
                      Profile
                    </Button>
                    {isArtisan() && (
                      <>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full border-primary text-primary hover:bg-muted"
                          onClick={() => {
                            navigate('/add-product');
                            setIsMobileMenuOpen(false);
                          }}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Product
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full"
                          onClick={() => {
                            navigate('/my-products');
                            setIsMobileMenuOpen(false);
                          }}
                        >
                          <Grid3X3 className="h-4 w-4 mr-2" />
                          My Products
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full relative"
                          onClick={() => {
                            navigate('/dashboard');
                            setIsMobileMenuOpen(false);
                          }}
                        >
                          <Bell className="h-4 w-4 mr-2" />
                          Requests
                          {pendingCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full px-1.5 py-0.5 leading-none min-w-[1.25rem] text-center">
                              {pendingCount > 99 ? '99+' : pendingCount}
                            </span>
                          )}
                        </Button>
                      </>
                    )}
                    {isAdmin() && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => {
                          navigate('/admin');
                          setIsMobileMenuOpen(false);
                        }}
                      >
                        <Settings className="h-4 w-4 mr-2" />
                        Admin Panel
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={() => {
                        handleLogout();
                        setIsMobileMenuOpen(false);
                      }}
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </Button>
                  </div>
                ) : (
                  <Button 
                    variant="default" 
                    size="sm" 
                    className="flex-1 nepal-gradient"
                    onClick={() => {
                      handleGetStarted();
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    Get Started
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;