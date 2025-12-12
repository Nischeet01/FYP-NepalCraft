import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [role, setRole] = useState<'artisan' | 'customer'>('customer');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Form validation states
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordConfirmError, setPasswordConfirmError] = useState<string | null>(null);
  const [isFormValid, setIsFormValid] = useState(false);

  // Get the redirect path from location state
  const from = location.state?.from || '/';

  // Password strength calculation
  const calculatePasswordStrength = (password: string) => {
    let strength = 0;
    const checks = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };
    
    strength = Object.values(checks).filter(Boolean).length;
    return { strength, checks };
  };

  const { strength: passwordStrength, checks: passwordChecks } = calculatePasswordStrength(password);

  // Real-time validation
  useEffect(() => {
    // Username validation
    if (username.length > 0) {
      if (username.length < 3) {
        setUsernameError('Username must be at least 3 characters long');
      } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        setUsernameError('Username can only contain letters, numbers, and underscores');
      } else {
        setUsernameError(null);
      }
    } else {
      setUsernameError(null);
    }

    // Email validation
    if (email.length > 0) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setEmailError('Please enter a valid email address');
      } else {
        setEmailError(null);
      }
    } else {
      setEmailError(null);
    }

    // Password validation
    if (password.length > 0) {
      if (password.length < 8) {
        setPasswordError('Password must be at least 8 characters long');
      } else if (passwordStrength < 3) {
        setPasswordError('Password must include uppercase, lowercase, and numbers');
      } else {
        setPasswordError(null);
      }
    } else {
      setPasswordError(null);
    }

    // Password confirmation validation
    if (passwordConfirm.length > 0) {
      if (password !== passwordConfirm) {
        setPasswordConfirmError('Passwords do not match');
      } else {
        setPasswordConfirmError(null);
      }
    } else {
      setPasswordConfirmError(null);
    }

    // Check if form is valid
    const isValid = 
      username.length >= 3 && 
      /^[a-zA-Z0-9_]+$/.test(username) &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      password.length >= 8 && 
      passwordStrength >= 3 &&
      password === passwordConfirm &&
      password.length > 0;

    setIsFormValid(isValid);
  }, [username, email, password, passwordConfirm, passwordStrength]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Prevent multiple submissions
    if (loading) {
      return;
    }
    
    // Check if form is valid before submission
    if (!isFormValid) {
      setError('Please fix the errors below before submitting');
      return;
    }
    
    setLoading(true);
    setError(null); // Clear any previous errors
    try {
      await register(username, email, password, passwordConfirm, role);
      toast({
        title: "Registration Successful!",
        description: "Your account has been created. You can now log in.",
      });
      // Clear the form
      setUsername('');
      setEmail('');
      setPassword('');
      setPasswordConfirm('');
      setRole('customer');
      navigate('/login', { replace: true });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Registration failed';
      setError(errorMessage);
      toast({
        title: "Registration Failed",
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
          <CardTitle>Create Account</CardTitle>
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

            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input 
                type="email" 
                className={`w-full border rounded p-2 ${
                  emailError ? 'border-red-500 focus:border-red-500' : 
                  email.length > 0 && !emailError ? 'border-green-500 focus:border-green-500' : 
                  'border-gray-300 focus:border-blue-500'
                } focus:outline-none focus:ring-1 focus:ring-blue-500`}
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                placeholder="Enter your email address"
                required 
              />
              {emailError && (
                <p className="text-red-500 text-xs mt-1">{emailError}</p>
              )}
            </div>

            {/* Role Selection Field */}
            <div>
              <label className="block text-sm font-medium mb-1">Account Type</label>
              <select 
                className="w-full border rounded p-2 border-gray-300 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={role} 
                onChange={e => setRole(e.target.value as 'artisan' | 'customer')}
                required
              >
                <option value="customer">Customer - Browse and purchase products</option>
                <option value="artisan">Artisan - Create and sell your crafts</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                {role === 'customer' 
                  ? 'As a customer, you can browse and purchase handmade products from artisans.'
                  : 'As an artisan, you can create and manage your own product listings.'
                }
              </p>
            </div>

            {/* Password Field with Strength Indicator */}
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
                minLength={8} 
              />
              
              {/* Password Strength Indicator */}
              {password.length > 0 && (
                <div className="mt-2">
                  <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                    <span>Password Strength</span>
                    <span className={`font-medium ${
                      passwordStrength <= 2 ? 'text-red-500' : 
                      passwordStrength <= 3 ? 'text-yellow-500' : 
                      'text-green-500'
                    }`}>
                      {passwordStrength <= 2 ? 'Weak' : 
                       passwordStrength <= 3 ? 'Medium' : 
                       'Strong'}
                    </span>
                  </div>
                  <Progress 
                    value={(passwordStrength / 5) * 100} 
                    className="h-2"
                  />
                  
                  {/* Password Requirements */}
                  <div className="mt-2 space-y-1">
                    <div className={`text-xs flex items-center ${
                      passwordChecks.length ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      <span className={`w-1 h-1 rounded-full mr-2 ${
                        passwordChecks.length ? 'bg-green-500' : 'bg-gray-300'
                      }`}></span>
                      At least 8 characters
                    </div>
                    <div className={`text-xs flex items-center ${
                      passwordChecks.lowercase ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      <span className={`w-1 h-1 rounded-full mr-2 ${
                        passwordChecks.lowercase ? 'bg-green-500' : 'bg-gray-300'
                      }`}></span>
                      Lowercase letter
                    </div>
                    <div className={`text-xs flex items-center ${
                      passwordChecks.uppercase ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      <span className={`w-1 h-1 rounded-full mr-2 ${
                        passwordChecks.uppercase ? 'bg-green-500' : 'bg-gray-300'
                      }`}></span>
                      Uppercase letter
                    </div>
                    <div className={`text-xs flex items-center ${
                      passwordChecks.number ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      <span className={`w-1 h-1 rounded-full mr-2 ${
                        passwordChecks.number ? 'bg-green-500' : 'bg-gray-300'
                      }`}></span>
                      Number
                    </div>
                    <div className={`text-xs flex items-center ${
                      passwordChecks.special ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      <span className={`w-1 h-1 rounded-full mr-2 ${
                        passwordChecks.special ? 'bg-green-500' : 'bg-gray-300'
                      }`}></span>
                      Special character
                    </div>
                  </div>
                </div>
              )}
              
              {passwordError && (
                <p className="text-red-500 text-xs mt-1">{passwordError}</p>
              )}
            </div>

            {/* Confirm Password Field */}
            <div>
              <label className="block text-sm font-medium mb-1">Confirm Password</label>
              <input 
                type="password" 
                className={`w-full border rounded p-2 ${
                  passwordConfirmError ? 'border-red-500 focus:border-red-500' : 
                  passwordConfirm.length > 0 && !passwordConfirmError ? 'border-green-500 focus:border-green-500' : 
                  'border-gray-300 focus:border-blue-500'
                } focus:outline-none focus:ring-1 focus:ring-blue-500`}
                value={passwordConfirm} 
                onChange={e => setPasswordConfirm(e.target.value)} 
                placeholder="Confirm your password"
                required 
                minLength={8} 
              />
              {passwordConfirmError && (
                <p className="text-red-500 text-xs mt-1">{passwordConfirmError}</p>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={loading || !isFormValid}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating Account...
                </div>
              ) : (
                'Create Account'
              )}
            </Button>
          </form>
          <div className="text-sm mt-4">Already have an account? <Link to="/login" className="text-primary underline">Login</Link></div>
        </CardContent>
      </Card>
    </div>
  );
}



