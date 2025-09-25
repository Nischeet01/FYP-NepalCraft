import { useQuery } from "@tanstack/react-query";
import { getProducts, Product, productImageSrc } from "@/lib/api";
import { Link } from "react-router-dom";

export default function Shop() {
  const { data: products, isLoading, error } = useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: getProducts,
  });

  if (isLoading) return <p className="p-4">Loading products...</p>;
  if (error) return <p className="p-4 text-red-500">Error loading products.</p>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Our Products</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {products?.map((product) => (
          <Link
            key={product.id}
            to={`/product/${product.id}`}
            className="border rounded-xl p-4 bg-white shadow-sm hover:shadow-lg hover:scale-[1.02] transition-transform duration-200 block"
          >
            <img
              src={productImageSrc(product)}
              alt={product.name}
              className="rounded-lg mb-3 h-48 w-full object-cover"
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder.svg"; }}
            />

            {/* Category + rating */}
            <div className="flex justify-between items-center mb-2">
              <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600">
                {product.category?.name}
              </span>
              <span className="text-sm text-yellow-600">⭐ {product.rating}</span>
            </div>

            {/* Product name */}
            <h3 className="font-semibold text-lg mb-1">{product.name}</h3>

            {/* Product description preview */}
            <p className="text-sm text-gray-500 line-clamp-2 mb-2">
              {product.description}
            </p>

            {/* Price */}
            <p className="font-semibold text-green-700">Rs {product.price}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
