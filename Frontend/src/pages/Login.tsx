import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Form validation states
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isFormValid, setIsFormValid] = useState(false);

  // Get the redirect path from location state
  const from = location.state?.from || '/';

  // Real-time validation
  useEffect(() => {
    // Username validation
    if (username.length > 0) {
      if (username.length < 3) {
        setUsernameError('Username must be at least 3 characters long');
      } else {
        setUsernameError(null);
      }
    } else {
      setUsernameError(null);
    }

    // Password validation
    if (password.length > 0) {
      if (password.length < 6) {
        setPasswordError('Password must be at least 6 characters long');
      } else {
        setPasswordError(null);
      }
    } else {
      setPasswordError(null);
    }

    // Check if form is valid
    const isValid = username.length >= 3 && password.length >= 6;
    setIsFormValid(isValid);
  }, [username, password]);

  // Load saved credentials if remember me was checked
  useEffect(() => {
    const savedUsername = localStorage.getItem('rememberedUsername');
    const savedRememberMe = localStorage.getItem('rememberMe') === 'true';
    
    if (savedRememberMe && savedUsername) {
      setUsername(savedUsername);
      setRememberMe(true);
    }
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Check if form is valid before submission
    if (!isFormValid) {
      setError('Please fix the errors below before submitting');
      return;
    }
    
    setLoading(true);
    try {
      await login(username, password);
      
      // Handle remember me functionality
      if (rememberMe) {
        localStorage.setItem('rememberedUsername', username);
        localStorage.setItem('rememberMe', 'true');
      } else {
        localStorage.removeItem('rememberedUsername');
        localStorage.removeItem('rememberMe');
      }
      
      toast({
        title: "Welcome back!",
        description: `Welcome back, ${username}`,
      });
      navigate(from, { replace: true });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed';
      setError(errorMessage);
      toast({
        title: "Login Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>Login</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            {error && (
              <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md border border-red-200">
                {error}
              </div>
            )}
            
            {/* Username Field */}
            <div>
              <label className="block text-sm font-medium mb-1">Username</label>
              <input 
                className={`w-full border rounded p-2 ${
                  usernameError ? 'border-red-500 focus:border-red-500' : 
                  username.length > 0 && !usernameError ? 'border-green-500 focus:border-green-500' : 
                  'border-gray-300 focus:border-blue-500'
                } focus:outline-none focus:ring-1 focus:ring-blue-500`}
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                placeholder="Enter your username"
                required 
              />
              {usernameError && (
                <p className="text-red-500 text-xs mt-1">{usernameError}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input 
                type="password" 
                className={`w-full border rounded p-2 ${
                  passwordError ? 'border-red-500 focus:border-red-500' : 
                  password.length > 0 && !passwordError ? 'border-green-500 focus:border-green-500' : 
                  'border-gray-300 focus:border-blue-500'
                } focus:outline-none focus:ring-1 focus:ring-blue-500`}
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                placeholder="Enter your password"
                required 
              />
              {passwordError && (
                <p className="text-red-500 text-xs mt-1">{passwordError}</p>
              )}
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="remember-me" 
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked as boolean)}
              />
              <label 
                htmlFor="remember-me" 
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Remember me
              </label>
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={loading || !isFormValid}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Logging in...
                </div>
              ) : (
                'Login'
              )}
            </Button>
          </form>
          <div className="text-sm mt-4 space-y-2">
            <div>New here? <Link to="/register" className="text-primary underline">Create an account</Link></div>
            <div><Link to="/forgot-password" className="text-primary underline">Forgot your password?</Link></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}



