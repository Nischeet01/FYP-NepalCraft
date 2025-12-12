import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { API_BASE, getArtisanStories, getArtisanProfile, getProductsByArtisan, artisanProfileImageSrc, productImageSrc, ArtisanProfile, Product } from '@/lib/api';
import { Button } from '@/components/ui/button';

export default function ArtisanPublic() {
  const { username } = useParams<{ username: string }>();
  const [stories, setStories] = useState<any[]>([]);
  const [profile, setProfile] = useState<ArtisanProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        if (!username) return;
        
        // Load profile, stories, and products in parallel
        const [profileData, storiesData, productsData] = await Promise.all([
          getArtisanProfile(username),
          getArtisanStories(username),
          getProductsByArtisan(username)
        ]);
        
        setProfile(profileData);
        setStories(storiesData);
        setProducts(productsData);
      } catch (e: any) {
        setError(e.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [username]);

  if (loading) return <p className="p-4">Loading artisan profile...</p>;
  if (error) return <p className="p-4 text-red-600">{error}</p>;
  if (!profile) return <p className="p-4">Artisan not found</p>;

  return (
    <div className="container py-10">
      <div className="max-w-6xl mx-auto">
        {/* Artisan Profile Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8" style={{ background: '#F1F0E4', borderColor: '#BCA88D' }}>
          <div className="flex flex-col md:flex-row gap-6">
            {/* Profile Picture */}
            <div className="flex-shrink-0">
              {profile.profile_picture ? (
                <img
                  src={profile.profile_picture.startsWith('http') 
                    ? profile.profile_picture 
                    : `http://127.0.0.1:8000${profile.profile_picture}`
                  }
                  alt={profile.username}
                  className="w-32 h-32 rounded-full object-cover border-4 border-[#7D8D86]"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder.svg"; }}
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-[#7D8D86] flex items-center justify-center text-white text-4xl font-bold">
                  {profile.username.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            
            {/* Profile Info */}
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2" style={{ color: '#3E3F29' }}>
                {profile.username}
              </h1>
              
              {profile.bio && (
                <p className="text-gray-700 mb-4 text-lg leading-relaxed">
                  {profile.bio}
                </p>
              )}
              
              {profile.location && (
                <p className="text-[#7D8D86] mb-4 flex items-center gap-2">
                  <span>📍</span> {profile.location}
                </p>
              )}
              
              <div className="flex flex-wrap gap-4 mb-4">
                {profile.facebook_link && (
                  <a 
                    href={profile.facebook_link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[#7D8D86] hover:text-[#3E3F29] transition-colors"
                  >
                    Facebook
                  </a>
                )}
                {profile.instagram_link && (
                  <a 
                    href={profile.instagram_link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[#7D8D86] hover:text-[#3E3F29] transition-colors"
                  >
                    Instagram
                  </a>
                )}
              </div>
              
              <p className="text-sm text-gray-500">
                Joined {new Date(profile.joined_at).toLocaleDateString()}
              </p>
            </div>
            
            {/* Collaborate Button */}
            <div className="flex-shrink-0">
              <Link to={`/co-create?artisan=${encodeURIComponent(profile.username)}`}>
                <Button 
                  className="bg-[#7D8D86] hover:bg-[#6c7c75] text-white px-6 py-3 rounded-lg"
                >
                  Collaborate
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Products Section */}
        {products.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6" style={{ color: '#3E3F29' }}>
              Products by {profile.username}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="bg-white rounded-xl shadow-md overflow-hidden"
                >
                  <img
                    src={productImageSrc(product)}
                    alt={product.name}
                    className="w-full h-48 object-cover"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder.svg"; }}
                  />
                  <div className="p-4">
                    <h3 className="font-semibold text-[#3E3F29] mb-2 line-clamp-2">
                      {product.name}
                    </h3>
                    <p className="text-[#7D8D86] font-bold">
                      Rs {product.price}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <span className="text-yellow-500">⭐</span>
                      <span className="text-sm text-gray-600">{product.rating}/5</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Stories Section */}
        {stories.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-6" style={{ color: '#3E3F29' }}>
              Stories from {profile.username}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {stories.map((story) => {
                const imgUrl = story.image ? (story.image.startsWith('http') ? story.image : `${API_BASE}${story.image.startsWith('/') ? '' : '/'}${story.image}`) : null;
                return (
                  <div key={story.id} className="rounded-xl border overflow-hidden bg-white shadow-md">
                    {imgUrl && (
                      <img src={imgUrl} alt="story" className="w-full h-48 object-cover" />
                    )}
                    <div className="p-4">
                      <p className="mb-2 text-[#3E3F29]">
                        {story.caption}
                      </p>
                      <p className="text-xs text-[#7D8D86]">
                        {new Date(story.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {products.length === 0 && stories.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              No products or stories available yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}


