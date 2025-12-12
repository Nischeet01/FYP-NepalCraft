import { useCart } from "@/context/CartContext";
import { Link } from "react-router-dom";
import { productImageSrc } from "@/lib/api";

export default function Cart() {
  const { cart, removeFromCart, clearCart, incrementQuantity, decrementQuantity, setQuantity } = useCart();

  if (cart.length === 0) {
    return (
      <div className="container py-10">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-6">Your Cart</h1>
          <p className="text-gray-600 mb-6">Your cart is empty.</p>
          <Link 
            to="/shop" 
            className="bg-[#3d4634] hover:bg-[#2e3528] text-white px-6 py-2 rounded-lg inline-block"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const total = cart.reduce(
    (sum, item) => sum + parseFloat(item.price) * item.quantity,
    0
  );

  return (
    <div className="container py-10">
      <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Your Cart</h1>
      <div className="space-y-4">
        {cart.map((item) => (
          <div
            key={item.id}
            className="flex items-center border p-4 rounded-lg shadow-sm bg-white"
          >
            <div className="flex-shrink-0 mr-4">
              <img
                src={productImageSrc(item)}
                alt={item.name}
                className="h-20 w-20 object-cover rounded-lg"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/placeholder.svg';
                }}
              />
            </div>
            <div className="flex-grow">
              <h2 className="font-semibold text-lg">{item.name}</h2>
              <p className="text-gray-600">Rs {item.price}</p>
              {item.category && (
                <p className="text-sm text-gray-500">{item.category.name}</p>
              )}
              <div className="mt-2 flex items-center space-x-2">
                <button
                  onClick={() => decrementQuantity(item.id)}
                  className="px-3 py-1 rounded-md border hover:bg-gray-50"
                  aria-label={`Decrease quantity of ${item.name}`}
                >
                  -
                </button>
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => setQuantity(item.id, Number(e.target.value))}
                  className="w-16 text-center border rounded-md py-1"
                />
                <button
                  onClick={() => incrementQuantity(item.id)}
                  className="px-3 py-1 rounded-md border hover:bg-gray-50"
                  aria-label={`Increase quantity of ${item.name}`}
                >
                  +
                </button>
              </div>
            </div>
            <div className="text-right">
              <p className="font-medium">Subtotal: Rs {(Number(item.price) * item.quantity).toFixed(2)}</p>
              <button
                onClick={() => removeFromCart(item.id)}
                className="text-red-600 hover:underline mt-2"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-between items-center">
        <p className="text-xl font-bold">Total: Rs {total.toFixed(2)}</p>
        <div className="space-x-4">
          <button
            onClick={clearCart}
            className="bg-red-600 text-white px-6 py-2 rounded-lg"
          >
            Clear Cart
          </button>
          <Link
            to="/checkout"
            state={{ cartItems: cart }}
            className="bg-[#3d4634] hover:bg-[#2e3528] text-white px-6 py-2 rounded-lg"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
}
