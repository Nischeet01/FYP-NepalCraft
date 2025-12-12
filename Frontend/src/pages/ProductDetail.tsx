import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getProduct, getProducts, Product, productImageSrc, artisanProfileImageSrc } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toast } = useToast();

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ["product", id],
    queryFn: () => getProduct(id!),
    enabled: !!id,
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: getProducts,
  });

  if (isLoading) return <p className="p-4">Loading product...</p>;
  if (!product) return <p className="p-4">Product not found</p>;

  const related = products?.filter(
    (p) => p.category.id === product.category.id && p.id !== product.id
  );

  return (
    <div className="container py-10">
      <div className="max-w-4xl mx-auto">
      {/* Product Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <img
          src={productImageSrc(product)}
          alt={product.name}
          className="rounded-xl shadow-md w-full object-cover"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder.svg"; }}
        />

        <div>
          <h1 className="text-3xl font-bold mb-3">{product.name}</h1>
          
          {/* Artisan Profile Section */}
          {product.artisan_username && (
            <Link 
              to={`/artisan/${product.artisan_username}`}
              className="flex items-center gap-3 mb-4"
            >
              {product.artisan_profile_picture ? (
                <img
                  src={product.artisan_profile_picture.startsWith('http') 
                    ? product.artisan_profile_picture 
                    : `http://127.0.0.1:8000/media/${product.artisan_profile_picture}`
                  }
                  alt={product.artisan_username}
                  className="w-12 h-12 rounded-full object-cover border-2 border-[#7D8D86]"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder.svg"; }}
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#7D8D86] flex items-center justify-center text-white font-semibold">
                  {product.artisan_username.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="font-medium text-[#3E3F29]">By: {product.artisan_username}</p>
              </div>
            </Link>
          )}
          
          {!product.artisan_username && (
            <p className="text-gray-600 mb-2">
              By: {product.artisan_name || "Unknown Artisan"}
            </p>
          )}

          <p className="text-lg font-semibold mb-4 text-green-700">
            Rs {product.price}
          </p>

          <p className="mb-4">{product.description}</p>

          <p className="text-sm text-gray-500 mb-4">
            Category: {product.category?.name}
          </p>
          <p className="text-sm text-yellow-600 mb-4">
            ⭐ Rating: {product.rating} / 5
          </p>

          {/* ✅ Buy Now (left) + Add to Cart (right) */}
          <div className="flex space-x-4">
            <button
              onClick={() => {
                toast({
                  title: "Proceeding to Checkout",
                  description: `Ready to purchase ${product.name}`,
                });
                navigate("/checkout", { state: { product } });
              }}
              className="bg-[#7D8D86] hover:bg-[#6c7c75] text-white px-6 py-2 rounded-lg"
            >
              Buy Now
            </button>
            <button
              onClick={() => addToCart(product)}
              className="bg-[#3d4634] hover:bg-[#2e3528] text-white px-6 py-2 rounded-lg"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related && related.length > 0 && (
        <div className="mt-12">
          <h2 className="text-2xl font-semibold mb-6">You may also like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`/product/${item.id}`}
                className="border rounded-xl p-3 bg-white shadow-sm hover:shadow-md hover:scale-[1.02] transition-transform duration-200 block"
              >
                <img
                  src={productImageSrc(item)}
                  alt={item.name}
                  className="rounded-lg mb-2 h-40 w-full object-cover"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder.svg"; }}
                />
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-gray-600">Rs {item.price}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
