import { useEffect, useState } from "react";
import { API_BASE } from "@/lib/api";
import { Link } from "react-router-dom";

interface CoCreateItem {
  id: number;
  name: string;
  email: string;
  description: string;
  image?: string | null;
  created_at: string;
}

export default function CoCreateGallery() {
  const [items, setItems] = useState<CoCreateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchItems() {
      try {
        const res = await fetch(`${API_BASE}/api/cocreate/`);
        if (!res.ok) throw new Error("Failed to load gallery");
        const data = await res.json();
        setItems(data);
      } catch (e: any) {
        setError(e.message || "Failed to load");
      } finally {
        setLoading(false);
      }
    }
    fetchItems();
  }, []);

  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold" style={{ color: '#3E3F29' }}>Community Gallery</h1>
        <p className="mt-2" style={{ color: '#7D8D86' }}>See ideas shared by the community.</p>
      </div>

      {loading && (
        <p className="text-muted-foreground">Loading...</p>
      )}
      {error && (
        <p className="text-red-600">{error}</p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const imgUrl = item.image
            ? (item.image.startsWith('http') ? item.image : `${API_BASE}${item.image.startsWith('/') ? '' : '/'}${item.image}`)
            : null;
          return (
            <Link
              to={`/cocreate/${item.id}`}
              key={item.id}
              className="group block rounded-lg overflow-hidden border"
              style={{ background: '#F1F0E4', borderColor: '#BCA88D' }}
            >
              <div className="relative">
                {imgUrl ? (
                  <img
                    src={imgUrl}
                    alt={item.name}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 flex items-center justify-center" style={{ background: '#fff' }}>
                    <span className="text-sm" style={{ color: '#7D8D86' }}>No image</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="px-4 py-2 rounded" style={{ background: '#BCA88D', color: '#3E3F29' }}>View Idea</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold mb-1" style={{ color: '#3E3F29' }}>{item.name}</h3>
                <p className="text-sm mb-2" style={{ color: '#7D8D86' }}>
                  {item.description.length > 150 ? `${item.description.slice(0, 150)}…` : item.description}
                </p>
                <p className="text-xs" style={{ color: '#7D8D86' }}>{new Date(item.created_at).toLocaleDateString()}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}


