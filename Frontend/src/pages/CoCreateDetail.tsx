import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { API_BASE } from "@/lib/api";

interface CoCreateItem {
  id: number;
  name: string;
  email: string;
  description: string;
  image?: string | null;
  created_at: string;
}

export default function CoCreateDetail() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<CoCreateItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchItem() {
      try {
        const res = await fetch(`${API_BASE}/api/cocreate/${id}/`);
        if (!res.ok) throw new Error("Failed to load idea");
        const data = await res.json();
        setItem(data);
      } catch (e: any) {
        setError(e.message || "Failed to load");
      } finally {
        setLoading(false);
      }
    }
    fetchItem();
  }, [id]);

  const imgUrl = item?.image
    ? (item.image.startsWith('http') ? item.image : `${API_BASE}${item.image.startsWith('/') ? '' : '/'}${item.image}`)
    : null;

  return (
    <div className="container py-10">
      <div className="mb-6">
        <Link to="/cocreate-gallery" className="text-sm" style={{ color: '#7D8D86' }}>
          ← Back to Gallery
        </Link>
      </div>

      {loading && <p className="text-muted-foreground">Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {item && (
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            {imgUrl ? (
              <img src={imgUrl} alt={item.name} className="w-full h-auto rounded border" />
            ) : (
              <div className="w-full aspect-video rounded border flex items-center justify-center" style={{ background: '#F1F0E4' }}>
                <span className="text-sm" style={{ color: '#7D8D86' }}>No image</span>
              </div>
            )}
          </div>
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: '#3E3F29' }}>{item.name}</h1>
            <p className="text-sm mb-4" style={{ color: '#7D8D86' }}>{new Date(item.created_at).toLocaleString()}</p>
            <p className="leading-relaxed" style={{ color: '#3E3F29' }}>{item.description}</p>
          </div>
        </div>
      )}
    </div>
  );
}


