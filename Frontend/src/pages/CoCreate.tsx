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
  Filter, 
  Plus, 
  Sparkles, 
  Users, 
  Clock, 
  CheckCircle, 
  Image as ImageIcon,
  Upload,
  Heart,
  MessageCircle,
  Share2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { API_BASE, getJSON } from "@/lib/api";

// Mock data for demonstration
const mockIdeas = [
  {
    id: 1,
    title: "Traditional Wooden Bowls Collection",
    description: "Create a modern collection of traditional Nepalese wooden bowls with contemporary finishes",
    category: "Woodwork",
    status: "active",
    artisan: {
      name: "Rajesh Thapa",
      avatar: "/api/placeholder/40/40",
      location: "Kathmandu"
    },
    image: "/api/placeholder/300/200",
    likes: 24,
    comments: 8,
    createdAt: "2 days ago"
  },
  {
    id: 2,
    title: "Dhaka Topi with Modern Twist",
    description: "Redesign the traditional Dhaka topi with sustainable materials and contemporary patterns",
    category: "Textiles",
    status: "completed",
    artisan: {
      name: "Sita Maharjan",
      avatar: "/api/placeholder/40/40",
      location: "Pokhara"
    },
    image: "/api/placeholder/300/200",
    likes: 42,
    comments: 15,
    createdAt: "1 week ago"
  },
  {
    id: 3,
    title: "Lokta Paper Art Installation",
    description: "Large-scale art installation using traditional Lokta paper techniques",
    category: "Paper Craft",
    status: "seeking",
    artisan: {
      name: "Amit Gurung",
      avatar: "/api/placeholder/40/40",
      location: "Bhaktapur"
    },
    image: "/api/placeholder/300/200",
    likes: 18,
    comments: 5,
    createdAt: "3 days ago"
  },
  {
    id: 4,
    title: "Metalwork Jewelry Series",
    description: "Contemporary jewelry inspired by traditional Nepalese metalwork patterns",
    category: "Metalwork",
    status: "active",
    artisan: {
      name: "Priya Sharma",
      avatar: "/api/placeholder/40/40",
      location: "Lalitpur"
    },
    image: "/api/placeholder/300/200",
    likes: 31,
    comments: 12,
    createdAt: "5 days ago"
  },
  {
    id: 5,
    title: "Ceramic Pottery Revival",
    description: "Revive ancient pottery techniques with modern glazing methods",
    category: "Ceramics",
    status: "active",
    artisan: {
      name: "Bikram Tamang",
      avatar: "/api/placeholder/40/40",
      location: "Dharan"
    },
    image: "/api/placeholder/300/200",
    likes: 27,
    comments: 9,
    createdAt: "1 day ago"
  },
  {
    id: 6,
    title: "Sustainable Bamboo Furniture",
    description: "Eco-friendly furniture designs using traditional bamboo weaving techniques",
    category: "Bamboo Work",
    status: "seeking",
    artisan: {
      name: "Deepa Rai",
      avatar: "/api/placeholder/40/40",
      location: "Chitwan"
    },
    image: "/api/placeholder/300/200",
    likes: 35,
    comments: 11,
    createdAt: "4 days ago"
  }
];

const categories = ["All", "Woodwork", "Textiles", "Paper Craft", "Metalwork", "Ceramics", "Bamboo Work"];
const statuses = ["All", "Active", "Seeking", "Completed"];

type ArtisanSuggestion = {
  id: number;
  username: string;
  full_name: string;
  profile_picture?: string | null;
};

export default function CoCreate() {
  // Live feed state
  const [items, setItems] = useState<Array<{
    id: number;
    title: string | null;
    description: string;
    image: string | null;
    status: 'pending' | 'accepted' | 'rejected';
    artisan: number | null;
    artisan_username?: string | null;
    created_at: string;
  }>>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [filterArtisan, setFilterArtisan] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [filterQ, setFilterQ] = useState<string>("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [showSubmissionForm, setShowSubmissionForm] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const { toast } = useToast();
  const location = useLocation();
  const [prefillArtisan, setPrefillArtisan] = useState<string | null>(null);
  const [artisanInput, setArtisanInput] = useState<string>("");
  const [artisanSuggestions, setArtisanSuggestions] = useState<ArtisanSuggestion[]>([]);
  const [artisanLoading, setArtisanLoading] = useState(false);
  const [artisanFetchError, setArtisanFetchError] = useState<string | null>(null);
  const [selectedArtisan, setSelectedArtisan] = useState<ArtisanSuggestion | null>(null);
  const [showArtisanDropdown, setShowArtisanDropdown] = useState(false);
  const artisanBlurTimeoutRef = useRef<number | null>(null);

  // Detect artisan from URL: /co-create?artisan=username
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const a = params.get('artisan');
    setPrefillArtisan(a && a.trim() ? a.trim() : null);
  }, [location.search]);

  // Sync artisan input when prefill changes and attempt to resolve the artisan ID
  useEffect(() => {
    if (artisanBlurTimeoutRef.current) {
      window.clearTimeout(artisanBlurTimeoutRef.current);
      artisanBlurTimeoutRef.current = null;
    }

    if (prefillArtisan) {
      setArtisanInput(prefillArtisan);
      setSelectedArtisan(null);
      setArtisanSuggestions([]);
      setShowArtisanDropdown(false);
      setArtisanFetchError(null);

      const controller = new AbortController();
      let cancelled = false;

      (async () => {
        try {
          setArtisanLoading(true);
          const res = await fetch(`${API_BASE}/api/artisans/?search=${encodeURIComponent(prefillArtisan)}`, {
            signal: controller.signal,
          });
          if (!res.ok) {
            throw new Error('Failed to fetch artisan suggestions');
          }
          const data: ArtisanSuggestion[] = await res.json();
          if (!cancelled) {
            const match = data.find((item) => item.username.toLowerCase() === prefillArtisan.toLowerCase());
            if (match) {
              setSelectedArtisan(match);
            }
          }
        } catch (error: any) {
          if (!cancelled && error?.name !== 'AbortError') {
            setArtisanFetchError(error?.message || 'Unable to load artisan');
          }
        } finally {
          if (!cancelled) {
            setArtisanLoading(false);
          }
        }
      })();

      return () => {
        cancelled = true;
        controller.abort();
      };
    } else {
      setArtisanInput('');
      setSelectedArtisan(null);
      setArtisanSuggestions([]);
      setArtisanFetchError(null);
      setShowArtisanDropdown(false);
      setArtisanLoading(false);
    }
  }, [prefillArtisan]);

  // Debounced search for artisan suggestions when typing manually
  useEffect(() => {
    if (prefillArtisan) return;

    const term = artisanInput.trim();
    setArtisanFetchError(null);

    if (term.length < 2) {
      setArtisanSuggestions([]);
      setShowArtisanDropdown(false);
      setArtisanLoading(false);
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      try {
        setArtisanLoading(true);
        const res = await fetch(`${API_BASE}/api/artisans/?search=${encodeURIComponent(term)}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error('Failed to fetch artisan suggestions');
        }
        const data: ArtisanSuggestion[] = await res.json();
        setArtisanSuggestions(data);
        setShowArtisanDropdown(true);
      } catch (error: any) {
        if (error?.name === 'AbortError') return;
        setArtisanFetchError(error?.message || 'Unable to load artisans');
        setArtisanSuggestions([]);
        setShowArtisanDropdown(true);
      } finally {
        setArtisanLoading(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [artisanInput, prefillArtisan]);

  // Clear selected artisan if the input no longer matches the chosen one (manual edit)
  useEffect(() => {
    if (prefillArtisan) return;
    if (selectedArtisan && artisanInput.trim().toLowerCase() !== selectedArtisan.username.toLowerCase()) {
      setSelectedArtisan(null);
    }
  }, [artisanInput, prefillArtisan, selectedArtisan]);

  useEffect(() => {
    return () => {
      if (artisanBlurTimeoutRef.current) {
        window.clearTimeout(artisanBlurTimeoutRef.current);
      }
    };
  }, []);

  // Build query string for filters
  const buildQuery = () => {
    const params = new URLSearchParams();
    if (filterArtisan.trim()) params.set('artisan', filterArtisan.trim());
    if (filterStatus) params.set('status', filterStatus);
    if (filterQ.trim()) params.set('q', filterQ.trim());
    const qs = params.toString();
    return qs ? `/api/co-create/?${qs}` : '/api/co-create/';
  };

  const loadFeed = async () => {
    try {
      setFeedError(null);
      setFeedLoading(true);
      const data = await getJSON(buildQuery());
      setItems(data as any);
    } catch (e: any) {
      setFeedError(e?.message || 'Failed to load co-create feed');
    } finally {
      setFeedLoading(false);
    }
  };

  // Load live Co-Create feed on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setFeedLoading(true);
        const data = await getJSON('/api/co-create/');
        if (mounted) setItems(data as any);
      } catch (e: any) {
        if (mounted) setFeedError(e?.message || 'Failed to load co-create feed');
      } finally {
        if (mounted) setFeedLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const feedImageSrc = (path: string | null) => {
    if (!path) return "/placeholder.svg";
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    const normalized = path.startsWith("/") ? path : `/${path}`;
    return `${API_BASE}${normalized}`;
  };

  const artisanAvatarSrc = (artisan: ArtisanSuggestion) => {
    const src = artisan.profile_picture;
    if (!src) return null;
    if (src.startsWith("http://") || src.startsWith("https://")) return src;
    const normalized = src.startsWith("/") ? src : `/${src}`;
    return `${API_BASE}${normalized}`;
  };

  const handleArtisanFocus = () => {
    if (artisanBlurTimeoutRef.current) {
      window.clearTimeout(artisanBlurTimeoutRef.current);
      artisanBlurTimeoutRef.current = null;
    }
    if (!prefillArtisan && (artisanSuggestions.length > 0 || artisanInput.trim().length >= 2)) {
      setShowArtisanDropdown(true);
    }
  };

  const handleArtisanBlur = () => {
    if (artisanBlurTimeoutRef.current) {
      window.clearTimeout(artisanBlurTimeoutRef.current);
    }
    artisanBlurTimeoutRef.current = window.setTimeout(() => {
      setShowArtisanDropdown(false);
    }, 150);
  };

  const handleSelectArtisan = (artisan: ArtisanSuggestion) => {
    setSelectedArtisan(artisan);
    setArtisanInput(artisan.username);
    setShowArtisanDropdown(false);
  };

  // Filter ideas based on search and filters
  const filteredIdeas = mockIdeas.filter(idea => {
    const matchesSearch = idea.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         idea.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || idea.category === selectedCategory;
    const matchesStatus = selectedStatus === "All" || idea.status === selectedStatus.toLowerCase();
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleSubmitIdea = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmissionStatus("loading");

    const form = e.currentTarget as HTMLFormElement | null;
    if (!form) return;

    const fd = new FormData(form);

    const trimmedArtisanInput = artisanInput.trim();
    if (selectedArtisan) {
      fd.set('artisan', String(selectedArtisan.id));
      fd.set('artisan_username', selectedArtisan.username);
    } else {
      fd.delete('artisan');
      if (trimmedArtisanInput) {
        fd.set('artisan_username', trimmedArtisanInput);
      } else {
        fd.delete('artisan_username');
      }
    }

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      setSubmissionStatus("success");
      form.reset();
      setPreviewUrl(null);
      setShowSubmissionForm(false);
      if (!prefillArtisan) {
        setArtisanInput('');
        setArtisanSuggestions([]);
        setSelectedArtisan(null);
        setShowArtisanDropdown(false);
      }
      setArtisanFetchError(null);
      setArtisanLoading(false);
      toast({
        title: "Idea Submitted!",
        description: "Your collaboration idea has been shared with the community.",
      });
    } catch (err: any) {
      console.error(err);
      setSubmissionStatus("error");
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your idea. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800 border-green-200";
      case "seeking": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "completed": return "bg-blue-100 text-blue-800 border-blue-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active": return <Clock className="h-3 w-3" />;
      case "seeking": return <Users className="h-3 w-3" />;
      case "completed": return <CheckCircle className="h-3 w-3" />;
      default: return <Clock className="h-3 w-3" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              Collaborative Crafting Platform
            </div>
            
            <h1 className="text-5xl md:text-6xl font-playfair font-bold text-primary mb-6 nepal-text-balance">
              Co-Create with 
              <span className="block bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                NepalCraft
              </span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
              Join our community of artisans and craft enthusiasts to bring innovative ideas to life. 
              Share your vision, collaborate with skilled makers, and create something extraordinary together.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="nepal-gradient text-lg px-8 py-6 nepal-hover-lift"
                onClick={() => setShowSubmissionForm(true)}
              >
                <Plus className="h-5 w-5 mr-2" />
                Start New Idea
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="text-lg px-8 py-6 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
              >
                <Users className="h-5 w-5 mr-2" />
                Explore Gallery
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filter Bar */}
      <section className="py-12 bg-gradient-to-r from-background via-card/30 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="space-y-6">
              {/* Search Bar */}
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  placeholder="Search by keyword or artisan name"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 pr-4 h-14 text-base bg-white/80 backdrop-blur-sm border-2 border-border/50 rounded-xl shadow-sm hover:border-primary/30 focus:border-primary focus:bg-white transition-all duration-200 placeholder:text-muted-foreground/70"
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                  <div className="w-2 h-2 bg-primary/20 rounded-full animate-pulse"></div>
                </div>
              </div>
              
              {/* Filter Section */}
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Category Filter */}
                <div className="flex-1">
                  <label className="block text-sm font-medium text-primary mb-2">
                    Category
                  </label>
                  <div className="relative">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full h-12 px-4 py-2 bg-white/80 backdrop-blur-sm border-2 border-border/50 rounded-xl text-primary text-base appearance-none cursor-pointer hover:border-primary/30 focus:border-primary focus:bg-white transition-all duration-200 shadow-sm"
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                      <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
                
                {/* Status Filter */}
                <div className="flex-1">
                  <label className="block text-sm font-medium text-primary mb-2">
                    Status
                  </label>
                  <div className="relative">
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="w-full h-12 px-4 py-2 bg-white/80 backdrop-blur-sm border-2 border-border/50 rounded-xl text-primary text-base appearance-none cursor-pointer hover:border-primary/30 focus:border-primary focus:bg-white transition-all duration-200 shadow-sm"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                      <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Active Filters Display */}
              {(searchTerm || selectedCategory !== "All" || selectedStatus !== "All") && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <span className="text-sm text-muted-foreground">Active filters:</span>
                  {searchTerm && (
                    <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                      Search: "{searchTerm}"
                    </Badge>
                  )}
                  {selectedCategory !== "All" && (
                    <Badge variant="secondary" className="bg-secondary/10 text-secondary border-secondary/20">
                      Category: {selectedCategory}
                    </Badge>
                  )}
                  {selectedStatus !== "All" && (
                    <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/20">
                      Status: {selectedStatus}
                    </Badge>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedCategory("All");
                      setSelectedStatus("All");
                    }}
                    className="text-xs text-muted-foreground hover:text-primary"
                  >
                    Clear all
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Ideas Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-playfair font-bold text-primary">
                Collaboration Ideas
              </h2>
              <p className="text-muted-foreground">
                {filteredIdeas.length} {filteredIdeas.length === 1 ? 'idea' : 'ideas'} found
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredIdeas.map((idea) => (
                <Card key={idea.id} className="nepal-card group overflow-hidden">
                  <div className="relative">
                    <img
                      src={idea.image}
                      alt={idea.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <Badge 
                      className={`absolute top-3 right-3 ${getStatusColor(idea.status)}`}
                    >
                      {getStatusIcon(idea.status)}
                      <span className="ml-1 capitalize">{idea.status}</span>
                    </Badge>
                  </div>
                  
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg font-semibold text-primary line-clamp-2 group-hover:text-secondary transition-colors">
                        {idea.title}
                      </CardTitle>
                    </div>
                    <Badge variant="secondary" className="w-fit">
                      {idea.category}
                    </Badge>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
                      {idea.description}
                    </p>
                    
                    {/* Artisan Info */}
                    <div className="flex items-center gap-3 mb-4">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={idea.artisan.avatar} />
                        <AvatarFallback className="text-xs">
                          {idea.artisan.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-primary truncate">
                          {idea.artisan.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {idea.artisan.location}
                        </p>
                      </div>
                    </div>
                    
                    {/* Engagement Stats */}
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                          <Heart className="h-4 w-4" />
                          <span>{idea.likes}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="h-4 w-4" />
                          <span>{idea.comments}</span>
                        </div>
                      </div>
                      <span className="text-xs">{idea.createdAt}</span>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex gap-2 mt-4">
                      <Button size="sm" className="flex-1 nepal-gradient">
                        Join Collaboration
                      </Button>
                      <Button size="sm" variant="outline">
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            {filteredIdeas.length === 0 && (
              <div className="text-center py-12">
                <div className="text-muted-foreground mb-4">
                  <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">No ideas found</h3>
                  <p>Try adjusting your search terms or filters</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Live Co-Create Feed (from backend) */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-playfair font-bold text-primary">Latest Co-Create Requests</h2>
              <p className="text-muted-foreground">{items.length} {items.length === 1 ? 'post' : 'posts'}</p>
            </div>

            {/* Search & Filter Bar (calls /api/co-create/?artisan=&status=&q=) */}
            <form
              onSubmit={(e) => { e.preventDefault(); loadFeed(); }}
              className="mb-6 grid grid-cols-1 md:grid-cols-12 gap-3"
            >
              <div className="md:col-span-4">
                <Input
                  placeholder="Search keyword"
                  value={filterQ}
                  onChange={(e) => setFilterQ(e.target.value)}
                  className="h-11"
                />
              </div>
              <div className="md:col-span-4">
                <Input
                  placeholder="Artisan username"
                  value={filterArtisan}
                  onChange={(e) => setFilterArtisan(e.target.value)}
                  className="h-11"
                />
              </div>
              <div className="md:col-span-3">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full h-11 px-3 py-2 border border-input rounded-md bg-background text-sm"
                >
                  <option value="">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div className="md:col-span-1 flex gap-2">
                <Button type="submit" className="flex-1 h-11">Filter</Button>
              </div>
            </form>

            {feedLoading && (
              <div className="text-center text-muted-foreground py-8">Loading feed...</div>
            )}
            {feedError && (
              <div className="text-center text-red-600 py-8">{feedError}</div>
            )}

            {!feedLoading && !feedError && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((item) => (
                  <Card key={item.id} className="nepal-card group overflow-hidden">
                    <div className="relative">
                      <img
                        src={feedImageSrc(item.image)}
                        alt={item.title || 'Co-Create idea'}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <Badge className="absolute top-3 right-3 bg-primary/10 text-primary border-primary/20 capitalize">
                        {item.status}
                      </Badge>
                    </div>

                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-lg font-semibold text-primary line-clamp-2 group-hover:text-secondary transition-colors">
                          {item.title || '(No title)'}
                        </CardTitle>
                      </div>
                    </CardHeader>

                    <CardContent className="pt-0">
                      <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
                        {item.description || '(No description)'}
                      </p>

                      {item.artisan_username && (
                        <div className="flex items-center gap-3 mb-4">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs">
                              {item.artisan_username.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-primary truncate">
                              {item.artisan_username}
                            </p>
                            <p className="text-xs text-muted-foreground">Artisan</p>
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2 mt-4">
                        <Button size="sm" className="flex-1 nepal-gradient">View Details</Button>
                        <Button size="sm" variant="outline"><Share2 className="h-4 w-4" /></Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Submission Form Modal */}
      {showSubmissionForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl font-playfair">Share Your Idea</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSubmissionForm(false)}
                >
                  ×
                </Button>
              </div>
            </CardHeader>
            
            <CardContent>
              <form onSubmit={handleSubmitIdea} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-primary mb-2 block">
                      Idea Title *
                    </label>
                    <Input
                      name="title"
                      placeholder="Give your idea a compelling title"
                      required
                      className="h-11"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-primary mb-2 block">
                      Category *
                    </label>
                    <select
                      name="category"
                      required
                      className="w-full h-11 px-3 py-2 border border-input rounded-md bg-background text-sm"
                    >
                      <option value="">Select a category</option>
                      {categories.slice(1).map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Visible Artisan field */}
                <div>
                  <label className="text-sm font-medium text-primary mb-2 block">
                    Artisan username (optional)
                  </label>
                  {prefillArtisan && (
                    <div className="mb-2 text-sm text-primary bg-primary/5 border border-primary/20 rounded-md px-3 py-2">
                      Collaborating with <span className="font-semibold">{prefillArtisan}</span>
                    </div>
                  )}
                  <div className="relative">
                    <Input
                      name="artisan_username"
                      placeholder="Search artisans by name or username"
                      value={prefillArtisan ?? artisanInput}
                      onChange={prefillArtisan ? undefined : (event) => setArtisanInput(event.target.value)}
                      readOnly={!!prefillArtisan}
                      autoComplete="off"
                      className="h-11"
                      onFocus={handleArtisanFocus}
                      onBlur={handleArtisanBlur}
                    />
                    {!prefillArtisan && showArtisanDropdown && (
                      <div className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md border border-border bg-background shadow-lg">
                        {artisanLoading ? (
                          <div className="px-3 py-2 text-sm text-muted-foreground">Searching artisans...</div>
                        ) : artisanSuggestions.length === 0 ? (
                          <div className="px-3 py-2 text-sm text-muted-foreground">
                            {artisanFetchError ? artisanFetchError : 'No artisans found'}
                          </div>
                        ) : (
                          artisanSuggestions.map((suggestion) => {
                            const avatar = artisanAvatarSrc(suggestion);
                            return (
                              <button
                                type="button"
                                key={suggestion.id}
                                className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-muted"
                                onMouseDown={(event) => {
                                  event.preventDefault();
                                  handleSelectArtisan(suggestion);
                                }}
                              >
                                <Avatar className="h-7 w-7">
                                  {avatar ? <AvatarImage src={avatar} alt={suggestion.full_name} /> : null}
                                  <AvatarFallback className="text-xs">
                                    {suggestion.username.slice(0, 2).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col">
                                  <span className="text-sm font-medium text-primary">{suggestion.full_name}</span>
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
                      Selected artisan: {selectedArtisan.full_name} (@{selectedArtisan.username})
                    </p>
                  )}
                  {artisanFetchError && (!showArtisanDropdown || !!prefillArtisan) && (
                    <p className="mt-1 text-xs text-red-600">{artisanFetchError}</p>
                  )}
                  {!!prefillArtisan && (
                    <p className="mt-1 text-xs text-muted-foreground">Pre-filled from URL. Clear the URL query to change.</p>
                  )}
                </div>
                
                <div>
                  <label className="text-sm font-medium text-primary mb-2 block">
                    Description *
                  </label>
                  <Textarea
                    name="description"
                    placeholder="Describe your idea in detail. What makes it special? What kind of collaboration are you looking for?"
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
                      name="image"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        if (file) {
                          const url = URL.createObjectURL(file);
                          setPreviewUrl((prev) => {
                            if (prev) URL.revokeObjectURL(prev);
                            return url;
                          });
                        } else {
                          if (previewUrl) URL.revokeObjectURL(previewUrl);
                          setPreviewUrl(null);
                        }
                      }}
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
                          <p className="text-sm text-muted-foreground">Click to change image</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">
                            Click to upload an image or drag and drop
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
                    onClick={() => setShowSubmissionForm(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submissionStatus === "loading"}
                    className="flex-1 nepal-gradient"
                  >
                    {submissionStatus === "loading" ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Share Idea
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