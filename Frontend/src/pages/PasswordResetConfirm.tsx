import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { confirmPasswordReset } from '@/lib/api';
import { Progress } from '@/components/ui/progress';

export default function PasswordResetConfirm() {
  const { uid, token } = useParams<{ uid: string; token: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  // Form validation states
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordConfirmError, setPasswordConfirmError] = useState<string | null>(null);
  const [isFormValid, setIsFormValid] = useState(false);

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

  const { strength: passwordStrength, checks: passwordChecks } = calculatePasswordStrength(newPassword);

  // Real-time validation
  useEffect(() => {
    // Password validation
    if (newPassword.length > 0) {
      if (newPassword.length < 8) {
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
    if (confirmPassword.length > 0) {
      if (newPassword !== confirmPassword) {
        setPasswordConfirmError('Passwords do not match');
      } else {
        setPasswordConfirmError(null);
      }
    } else {
      setPasswordConfirmError(null);
    }

    // Check if form is valid
    const isValid = 
      newPassword.length >= 8 && 
      passwordStrength >= 3 &&
      newPassword === confirmPassword &&
      newPassword.length > 0;

    setIsFormValid(isValid);
  }, [newPassword, confirmPassword, passwordStrength]);

  useEffect(() => {
    if (!uid || !token) {
      navigate('/login');
    }
  }, [uid, token, navigate]);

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
      await confirmPasswordReset(token!, uid!, newPassword, confirmPassword);
      setSuccess(true);
      toast({
        title: "Password Reset Successfully",
        description: "Your password has been reset. You can now login with your new password.",
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reset password';
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="container mx-auto px-4 py-10 max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Password Reset Successful</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Your password has been successfully reset. You can now login with your new password.
            </p>
            <Link to="/login">
              <Button className="w-full">
                Go to Login
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>Set New Password</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            {error && (
              <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md border border-red-200">
                {error}
              </div>
            )}
            
            {/* New Password Field with Strength Indicator */}
            <div>
              <label className="block text-sm font-medium mb-1">New Password</label>
              <input
                type="password"
                className={`w-full border rounded p-2 ${
                  passwordError ? 'border-red-500 focus:border-red-500' : 
                  newPassword.length > 0 && !passwordError ? 'border-green-500 focus:border-green-500' : 
                  'border-gray-300 focus:border-blue-500'
                } focus:outline-none focus:ring-1 focus:ring-blue-500`}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                required
                minLength={8}
              />
              
              {/* Password Strength Indicator */}
              {newPassword.length > 0 && (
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
              <label className="block text-sm font-medium mb-1">Confirm New Password</label>
              <input
                type="password"
                className={`w-full border rounded p-2 ${
                  passwordConfirmError ? 'border-red-500 focus:border-red-500' : 
                  confirmPassword.length > 0 && !passwordConfirmError ? 'border-green-500 focus:border-green-500' : 
                  'border-gray-300 focus:border-blue-500'
                } focus:outline-none focus:ring-1 focus:ring-blue-500`}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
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
                  Resetting Password...
                </div>
              ) : (
                'Reset Password'
              )}
            </Button>
          </form>
          <div className="text-sm mt-4 text-center">
            <Link to="/login" className="text-primary underline">Back to Login</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
