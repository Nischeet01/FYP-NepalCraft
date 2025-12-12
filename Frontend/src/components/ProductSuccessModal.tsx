import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Sparkles, ArrowRight, Package } from 'lucide-react';

interface ProductSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName?: string;
}

const ProductSuccessModal = ({ isOpen, onClose, productName }: ProductSuccessModalProps) => {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (isOpen) {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            navigate('/shop');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isOpen, navigate]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md mx-auto animate-in fade-in-0 zoom-in-95 duration-300">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="h-8 w-8 text-secondary" />
          </div>
          <CardTitle className="text-2xl font-bold text-primary">
            Product Added Successfully!
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            {productName && `"${productName}"`} has been added to NepalCraft and is now live in the shop.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted/30 border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 text-primary mb-2">
              <Sparkles className="h-4 w-4" />
              <span className="font-medium">What's next?</span>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Your product is now visible to customers</li>
              <li>• You'll receive notifications for orders</li>
              <li>• Manage your products from your dashboard</li>
            </ul>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={() => navigate('/shop')}
              className="flex-1 nepal-gradient"
            >
              <Package className="h-4 w-4 mr-2" />
              View in Shop
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/add-product')}
              className="flex-1"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Add Another
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground text-center">
            Redirecting to shop in {countdown} seconds...
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductSuccessModal;
