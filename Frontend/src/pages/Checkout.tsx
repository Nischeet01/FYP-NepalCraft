import { useLocation, Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

export default function Checkout() {
  const location = useLocation();
  const { product } = location.state || {};
  const { toast } = useToast();

  if (!product) {
    return (
      <div className="container py-10">
        <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-2xl font-bold mb-4">No product selected</h1>
        <Link to="/shop" className="text-green-700 underline">
          Go back to Shop
        </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>

      <div className="border rounded-lg p-6 shadow-sm bg-white mb-6">
        <img
          src={product.image_url}
          alt={product.name}
          className="h-48 w-full object-cover rounded-lg mb-4"
        />
        <h2 className="text-xl font-semibold mb-2">{product.name}</h2>
        <p className="text-gray-600 mb-2">Rs {product.price}</p>
        <p className="text-sm text-gray-500">{product.category?.name}</p>
      </div>

      <form 
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          toast({
            title: "Order Confirmed!",
            description: `Your order for ${product.name} has been placed successfully.`,
          });
        }}
      >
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
        <div>
          <label className="block text-sm font-medium mb-1">Address</label>
          <textarea
            className="w-full border rounded-lg p-2"
            placeholder="Enter your delivery address"
            required
          />
        </div>
        <button
          type="submit"
          className="bg-[#3d4634] hover:bg-[#2e3528] text-white px-6 py-2 rounded-lg"
        >
          Confirm Purchase
        </button>
      </form>
      </div>
    </div>
  );
}
