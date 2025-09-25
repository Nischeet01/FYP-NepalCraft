import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  return (
    <div className="container mx-auto px-4 py-10 max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle>My Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div><span className="font-medium">Username:</span> {user?.username}</div>
          <div><span className="font-medium">Email:</span> {user?.email}</div>
          <Button 
            onClick={async () => {
              try {
                await logout();
                toast({
                  title: "Logged out",
                  description: "You have been successfully logged out",
                });
                navigate('/');
              } catch (error) {
                console.error('Logout failed:', error);
              }
            }} 
            className="mt-4"
          >
            Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}



