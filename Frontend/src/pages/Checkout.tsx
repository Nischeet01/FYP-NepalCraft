import { useLocation, Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { CartItem } from "@/context/CartContext";
import { productImageSrc } from "@/lib/api";

export default function Checkout() {
  const location = useLocation();
  const { product, cartItems } = location.state || {};
  const { toast } = useToast();

  // Determine if we're checking out a single product or cart items
  const isCartCheckout = cartItems && cartItems.length > 0;
  const items = isCartCheckout ? cartItems : (product ? [product] : []);

  if (items.length === 0) {
    return (
      <div className="container py-10">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">No items to checkout</h1>
          <Link to="/shop" className="text-[#3d4634] underline">
            Go back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const total = items.reduce((sum: number, item: CartItem) => {
    const quantity = isCartCheckout ? item.quantity : 1;
    return sum + parseFloat(item.price) * quantity;
  }, 0);

  const itemNames = items.map((item: CartItem) => item.name).join(", ");

  return (
    <div className="container py-10">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Checkout</h1>

        {/* Order Summary */}
        <div className="border rounded-lg p-6 shadow-sm bg-white mb-6">
          <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
          <div className="space-y-4">
            {items.map((item: CartItem) => {
              const quantity = isCartCheckout ? item.quantity : 1;
              return (
                <div key={item.id} className="flex items-center border-b pb-4 last:border-b-0">
                  <div className="flex-shrink-0 mr-4">
                    <img
                      src={productImageSrc(item)}
                      alt={item.name}
                      className="h-16 w-16 object-cover rounded-lg"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/placeholder.svg';
                      }}
                    />
                  </div>
                  <div className="flex-grow">
                    <h3 className="font-semibold">{item.name}</h3>
                    <p className="text-gray-600">Rs {item.price}</p>
                    {item.category && (
                      <p className="text-sm text-gray-500">{item.category.name}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-medium">Qty: {quantity}</p>
                    <p className="font-medium">Rs {(parseFloat(item.price) * quantity).toFixed(2)}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 pt-4 border-t">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">Total:</span>
              <span className="text-xl font-bold">Rs {total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Checkout Form */}
        <form 
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            toast({
              title: "Order Confirmed!",
              description: `Your order for ${itemNames} has been placed successfully.`,
            });
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input
                type="text"
                className="w-full border rounded-lg p-2"
                placeholder="Enter your full name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                className="w-full border rounded-lg p-2"
                placeholder="Enter your email"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Phone Number</label>
              <input
                type="tel"
                className="w-full border rounded-lg p-2"
                placeholder="Enter your phone number"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">City</label>
              <input
                type="text"
                className="w-full border rounded-lg p-2"
                placeholder="Enter your city"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Delivery Address</label>
            <textarea
              className="w-full border rounded-lg p-2"
              placeholder="Enter your complete delivery address"
              rows={3}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Payment Method</label>
            <select className="w-full border rounded-lg p-2" required>
              <option value="">Select payment method</option>
              <option value="cod">Cash on Delivery</option>
              <option value="bank">Bank Transfer</option>
              <option value="esewa">eSewa</option>
              <option value="khalti">Khalti</option>
            </select>
          </div>
          <div className="flex justify-between items-center pt-4">
            <Link 
              to={isCartCheckout ? "/cart" : "/shop"}
              className="text-[#3d4634] underline"
            >
              ← Back to {isCartCheckout ? "Cart" : "Shop"}
            </Link>
            <button
              type="submit"
              className="bg-[#3d4634] hover:bg-[#2e3528] text-white px-8 py-3 rounded-lg text-lg font-medium"
            >
              Confirm Purchase
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
