import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, 
  Plus, 
  Sparkles, 
  Upload,
  Share2,
  X
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { API_BASE, getJSON, postCoCreate } from "@/lib/api";

type CoCreateItem = {
  id: number;
  title: string | null;
  description: string;
  image: string | null;
  status: 'pending' | 'accepted' | 'rejected';
  artisan: number | null;
  artisan_username?: string | null;
  created_at: string;
};

type ArtisanSuggestion = {
  id: number;
  username: string;
  full_name: string;
  profile_picture?: string | null;
};

export default function CoCreate() {
  const [items, setItems] = useState<CoCreateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterArtisan, setFilterArtisan] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  
  // Form state
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    artisan_username: "",
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  // Artisan autocomplete
  const [artisanInput, setArtisanInput] = useState("");
  const [artisanSuggestions, setArtisanSuggestions] = useState<ArtisanSuggestion[]>([]);
  const [artisanLoading, setArtisanLoading] = useState(false);
  const [selectedArtisan, setSelectedArtisan] = useState<ArtisanSuggestion | null>(null);
  const [showArtisanDropdown, setShowArtisanDropdown] = useState(false);
  const artisanBlurTimeoutRef = useRef<number | null>(null);
  
  const { toast } = useToast();
  const location = useLocation();

  // Check for artisan prefill from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const artisanParam = params.get('artisan');
    if (artisanParam) {
      setFormData(prev => ({ ...prev, artisan_username: artisanParam }));
      setArtisanInput(artisanParam);
    }
  }, [location.search]);

  // Load co-create items
  const loadItems = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (filterArtisan.trim()) params.set('artisan', filterArtisan.trim());
      if (filterStatus) params.set('status', filterStatus);
      
      const url = params.toString() 
        ? `/api/co-create/?${params.toString()}` 
        : '/api/co-create/';
      
      const data = await getJSON(url);
      setItems(data as CoCreateItem[]);
    } catch (e: any) {
      setError(e?.message || 'Failed to load co-create requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  // Artisan search with debounce
  useEffect(() => {
    const term = artisanInput.trim();
    if (term.length < 2) {
      setArtisanSuggestions([]);
      return;
    }

    const timeoutId = setTimeout(async () => {
      try {
        setArtisanLoading(true);
        const res = await fetch(`${API_BASE}/api/artisans/?search=${encodeURIComponent(term)}`);
        if (!res.ok) throw new Error('Failed to fetch artisans');
        const data = await res.json();
        setArtisanSuggestions(data);
        setShowArtisanDropdown(true);
      } catch (error) {
        setArtisanSuggestions([]);
      } finally {
        setArtisanLoading(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [artisanInput]);

  const handleArtisanFocus = () => {
    if (artisanBlurTimeoutRef.current) {
      clearTimeout(artisanBlurTimeoutRef.current);
      artisanBlurTimeoutRef.current = null;
    }
    if (artisanSuggestions.length > 0 || artisanInput.trim().length >= 2) {
      setShowArtisanDropdown(true);
    }
  };

  const handleArtisanBlur = () => {
    artisanBlurTimeoutRef.current = window.setTimeout(() => {
      setShowArtisanDropdown(false);
    }, 150);
  };

  const handleSelectArtisan = (artisan: ArtisanSuggestion) => {
    setSelectedArtisan(artisan);
    setArtisanInput(artisan.username);
    setFormData(prev => ({ ...prev, artisan_username: artisan.username }));
    setShowArtisanDropdown(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      
      if (selectedArtisan) {
        formDataToSend.append('artisan', String(selectedArtisan.id));
      } else if (formData.artisan_username.trim()) {
        formDataToSend.append('artisan_username', formData.artisan_username.trim());
      }
      
      if (selectedFile) {
        formDataToSend.append('image', selectedFile);
      }

      await postCoCreate(formDataToSend);
      
      toast({
        title: "Success!",
        description: "Your co-create request has been submitted.",
      });
      
      // Reset form
      setFormData({ title: "", description: "", artisan_username: "" });
      setArtisanInput("");
      setSelectedArtisan(null);
      setSelectedFile(null);
      setPreviewUrl(null);
      setShowForm(false);
      
      // Reload items
      loadItems();
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message || "Failed to submit request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    }
  };

  const getImageUrl = (path: string | null) => {
    if (!path) return "/placeholder.svg";
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
  };

  const getArtisanAvatar = (artisan: ArtisanSuggestion) => {
    if (!artisan.profile_picture) return null;
    if (artisan.profile_picture.startsWith("http")) return artisan.profile_picture;
    return `${API_BASE}${artisan.profile_picture.startsWith("/") ? artisan.profile_picture : `/${artisan.profile_picture}`}`;
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      accepted: "bg-green-100 text-green-800 border-green-200",
      rejected: "bg-red-100 text-red-800 border-red-200",
    };
    return styles[status as keyof typeof styles] || "bg-gray-100 text-gray-800";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-16 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              Collaborative Crafting Platform
            </div>
            
            <h1 className="text-4xl md:text-5xl font-playfair font-bold text-primary mb-4">
              Co-Create with NepalCraft
            </h1>
            
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Share your creative ideas and collaborate with skilled artisans to bring your vision to life.
            </p>
            
            <Button 
              size="lg" 
              className="nepal-gradient text-lg px-8 py-6"
              onClick={() => setShowForm(true)}
            >
              <Plus className="h-5 w-5 mr-2" />
              Share Your Idea
            </Button>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="py-8 bg-card/50 border-b">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <form 
              onSubmit={(e) => { e.preventDefault(); loadItems(); }}
              className="grid grid-cols-1 md:grid-cols-12 gap-3"
            >
              <div className="md:col-span-5">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder="Search ideas..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-11"
                  />
                </div>
              </div>
              
              <div className="md:col-span-3">
                <Input
                  placeholder="Artisan username"
                  value={filterArtisan}
                  onChange={(e) => setFilterArtisan(e.target.value)}
                  className="h-11"
                />
              </div>
              
              <div className="md:col-span-2">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full h-11 px-3 py-2 border border-input rounded-md bg-background text-sm"
                >
                  <option value="">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              
              <div className="md:col-span-2 flex gap-2">
                <Button type="submit" className="flex-1 h-11">Search</Button>
                {(searchQuery || filterArtisan || filterStatus) && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("");
                      setFilterArtisan("");
                      setFilterStatus("");
                      loadItems();
                    }}
                    className="h-11"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Co-Create Items Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            {loading && (
              <div className="text-center py-12 text-muted-foreground">
                Loading co-create requests...
              </div>
            )}
            
            {error && (
              <div className="text-center py-12 text-red-600">
                {error}
              </div>
            )}
            
            {!loading && !error && items.length === 0 && (
              <div className="text-center py-12">
                <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No ideas found</h3>
                <p className="text-muted-foreground mb-4">
                  Be the first to share a creative idea!
                </p>
                <Button onClick={() => setShowForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Share Your Idea
                </Button>
              </div>
            )}
            
            {!loading && !error && items.length > 0 && (
              <>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-playfair font-bold text-primary">
                    Community Ideas
                  </h2>
                  <p className="text-muted-foreground">
                    {items.length} {items.length === 1 ? 'idea' : 'ideas'}
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.map((item) => (
                    <Card key={item.id} className="nepal-card group overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="relative">
                        <img
                          src={getImageUrl(item.image)}
                          alt={item.title || 'Co-create idea'}
                          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <Badge className={`absolute top-3 right-3 capitalize ${getStatusBadge(item.status)}`}>
                          {item.status}
                        </Badge>
                      </div>
                      
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg font-semibold text-primary line-clamp-2">
                          {item.title || '(No title)'}
                        </CardTitle>
                      </CardHeader>
                      
                      <CardContent className="pt-0">
                        <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
                          {item.description || '(No description)'}
                        </p>
                        
                        {item.artisan_username && (
                          <div className="flex items-center gap-2 mb-4">
                            <Avatar className="h-7 w-7">
                              <AvatarFallback className="text-xs">
                                {item.artisan_username.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-primary truncate">
                                @{item.artisan_username}
                              </p>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                          <span>{formatDate(item.created_at)}</span>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            className="flex-1 nepal-gradient"
                            asChild
                          >
                            <Link to={`/cocreate/${item.id}`}>
                              View Details
                            </Link>
                          </Button>
                          <Button size="sm" variant="outline">
                            <Share2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Submission Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl font-playfair">Share Your Idea</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowForm(false);
                    setFormData({ title: "", description: "", artisan_username: "" });
                    setArtisanInput("");
                    setSelectedArtisan(null);
                    setSelectedFile(null);
                    setPreviewUrl(null);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-primary mb-2 block">
                    Idea Title *
                  </label>
                  <Input
                    placeholder="Give your idea a compelling title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    required
                    className="h-11"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-primary mb-2 block">
                    Artisan (Optional)
                  </label>
                  <div className="relative">
                    <Input
                      placeholder="Search artisans by username"
                      value={artisanInput}
                      onChange={(e) => {
                        setArtisanInput(e.target.value);
                        setFormData(prev => ({ ...prev, artisan_username: e.target.value }));
                        setSelectedArtisan(null);
                      }}
                      className="h-11"
                      onFocus={handleArtisanFocus}
                      onBlur={handleArtisanBlur}
                      autoComplete="off"
                    />
                    {showArtisanDropdown && (artisanSuggestions.length > 0 || artisanLoading) && (
                      <div className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md border border-border bg-background shadow-lg">
                        {artisanLoading ? (
                          <div className="px-3 py-2 text-sm text-muted-foreground">Searching...</div>
                        ) : (
                          artisanSuggestions.map((suggestion) => {
                            const avatar = getArtisanAvatar(suggestion);
                            return (
                              <button
                                type="button"
                                key={suggestion.id}
                                className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-muted"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  handleSelectArtisan(suggestion);
                                }}
                              >
                                <Avatar className="h-7 w-7">
                                  {avatar ? <AvatarImage src={avatar} /> : null}
                                  <AvatarFallback className="text-xs">
                                    {suggestion.username.slice(0, 2).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col">
                                  <span className="text-sm font-medium">{suggestion.full_name}</span>
                                  <span className="text-xs text-muted-foreground">@{suggestion.username}</span>
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                  {selectedArtisan && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Selected: {selectedArtisan.full_name} (@{selectedArtisan.username})
                    </p>
                  )}
                </div>
                
                <div>
                  <label className="text-sm font-medium text-primary mb-2 block">
                    Description *
                  </label>
                  <Textarea
                    placeholder="Describe your idea in detail..."
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    required
                    rows={4}
                    className="resize-none"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-primary mb-2 block">
                    Image (Optional)
                  </label>
                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                      id="image-upload"
                    />
                    <label htmlFor="image-upload" className="cursor-pointer">
                      {previewUrl ? (
                        <div className="space-y-2">
                          <img
                            src={previewUrl}
                            alt="Preview"
                            className="max-h-32 mx-auto rounded border"
                          />
                          <p className="text-sm text-muted-foreground">Click to change</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">
                            Click to upload an image
                          </p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>
                
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      setFormData({ title: "", description: "", artisan_username: "" });
                      setArtisanInput("");
                      setSelectedArtisan(null);
                      setSelectedFile(null);
                      setPreviewUrl(null);
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 nepal-gradient"
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Submit Idea
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
