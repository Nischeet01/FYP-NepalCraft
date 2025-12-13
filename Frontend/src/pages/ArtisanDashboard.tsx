import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Sparkles, 
  CheckCircle, 
  XCircle, 
  Clock,
  Mail,
  User,
  Image as ImageIcon
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { API_BASE, getMyCoCreateRequests, updateCoCreateRequest } from "@/lib/api";
import { Link } from "react-router-dom";

type CoCreateRequest = {
  id: number;
  title: string | null;
  description: string;
  image: string | null;
  status: 'pending' | 'accepted' | 'rejected';
  name: string;
  email: string;
  artisan_username?: string | null;
  created_at: string;
};

export default function ArtisanDashboard() {
  const { user, isArtisan } = useAuth();
  const { toast } = useToast();
  const [requests, setRequests] = useState<CoCreateRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<number | null>(null);

  useEffect(() => {
    if (isArtisan()) {
      loadRequests();
    } else {
      setLoading(false);
    }
  }, [isArtisan]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getMyCoCreateRequests();
      setRequests(data);
    } catch (e: any) {
      setError(e?.message || 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: number, status: 'accepted' | 'rejected') => {
    try {
      setUpdating(id);
      await updateCoCreateRequest(id, status);
      toast({
        title: "Success",
        description: `Request ${status === 'accepted' ? 'accepted' : 'rejected'} successfully.`,
      });
      // Reload requests
      await loadRequests();
    } catch (e: any) {
      toast({
        title: "Error",
        description: e?.message || "Failed to update request",
        variant: "destructive",
      });
    } finally {
      setUpdating(null);
    }
  };

  const getImageUrl = (path: string | null) => {
    if (!path) return null;
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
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

  if (!isArtisan()) {
  return (
    <div className="container py-10">
        <div className="text-center py-12">
          <h1 className="text-2xl font-semibold mb-2">Access Denied</h1>
          <p className="text-muted-foreground">This page is only available for artisans.</p>
        </div>
    </div>
  );
}

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const acceptedRequests = requests.filter(r => r.status === 'accepted');
  const rejectedRequests = requests.filter(r => r.status === 'rejected');

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-playfair font-bold text-primary mb-2">
            Co-Create Requests
          </h1>
          <p className="text-muted-foreground">
            Manage incoming collaboration requests from customers.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Pending Requests
                </CardTitle>
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{pendingRequests.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Accepted
                </CardTitle>
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{acceptedRequests.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Requests
                </CardTitle>
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{requests.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Co-Create Requests Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-playfair font-bold text-primary">
              Co-Create Requests
            </h2>
            <Link to="/co-create">
              <Button variant="outline">
                <Sparkles className="h-4 w-4 mr-2" />
                View All Ideas
              </Button>
            </Link>
          </div>

          {loading && (
            <div className="text-center py-12 text-muted-foreground">
              Loading requests...
            </div>
          )}

          {error && (
            <div className="text-center py-12 text-red-600">
              {error}
            </div>
          )}

          {!loading && !error && requests.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No requests yet</h3>
                <p className="text-muted-foreground mb-4">
                  When someone shares a co-create idea with you, it will appear here.
                </p>
                <Link to="/co-create">
                  <Button>
                    Explore Co-Create Ideas
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {!loading && !error && requests.length > 0 && (
            <div className="space-y-4">
              {/* Pending Requests */}
              {pendingRequests.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-primary mb-4 flex items-center gap-2">
                    <Clock className="h-5 w-5 text-yellow-600" />
                    Pending ({pendingRequests.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {pendingRequests.map((request) => (
                      <Card key={request.id} className="nepal-card">
                        <div className="relative">
                          {getImageUrl(request.image) ? (
                            <img
                              src={getImageUrl(request.image)!}
                              alt={request.title || 'Request'}
                              className="w-full h-48 object-cover rounded-t-lg"
                            />
                          ) : (
                            <div className="w-full h-48 bg-muted flex items-center justify-center rounded-t-lg">
                              <ImageIcon className="h-12 w-12 text-muted-foreground opacity-50" />
                            </div>
                          )}
                          <Badge className={`absolute top-3 right-3 capitalize ${getStatusBadge(request.status)}`}>
                            {request.status}
                          </Badge>
                        </div>

                        <CardHeader>
                          <CardTitle className="text-lg line-clamp-2">
                            {request.title || '(No title)'}
                          </CardTitle>
                        </CardHeader>

                        <CardContent>
                          <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                            {request.description || '(No description)'}
                          </p>

                          <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-2 text-sm">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span className="text-muted-foreground">{request.name}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              <span className="text-muted-foreground truncate">{request.email}</span>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {formatDate(request.created_at)}
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="flex-1 bg-green-600 hover:bg-green-700"
                              onClick={() => handleStatusUpdate(request.id, 'accepted')}
                              disabled={updating === request.id}
                            >
                              {updating === request.id ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                              ) : (
                                <>
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Accept
                                </>
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1 border-red-300 text-red-600 hover:bg-red-50"
                              onClick={() => handleStatusUpdate(request.id, 'rejected')}
                              disabled={updating === request.id}
                            >
                              {updating === request.id ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600" />
                              ) : (
                                <>
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Reject
                                </>
                              )}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Accepted Requests */}
              {acceptedRequests.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-lg font-semibold text-primary mb-4 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    Accepted ({acceptedRequests.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {acceptedRequests.map((request) => (
                      <Card key={request.id} className="nepal-card opacity-75">
                        <div className="relative">
                          {getImageUrl(request.image) ? (
                            <img
                              src={getImageUrl(request.image)!}
                              alt={request.title || 'Request'}
                              className="w-full h-48 object-cover rounded-t-lg"
                            />
                          ) : (
                            <div className="w-full h-48 bg-muted flex items-center justify-center rounded-t-lg">
                              <ImageIcon className="h-12 w-12 text-muted-foreground opacity-50" />
                            </div>
                          )}
                          <Badge className={`absolute top-3 right-3 capitalize ${getStatusBadge(request.status)}`}>
                            {request.status}
                          </Badge>
                        </div>

                        <CardHeader>
                          <CardTitle className="text-lg line-clamp-2">
                            {request.title || '(No title)'}
                          </CardTitle>
                        </CardHeader>

                        <CardContent>
                          <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                            {request.description || '(No description)'}
                          </p>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span className="text-muted-foreground">{request.name}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              <span className="text-muted-foreground truncate">{request.email}</span>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {formatDate(request.created_at)}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Rejected Requests */}
              {rejectedRequests.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-lg font-semibold text-primary mb-4 flex items-center gap-2">
                    <XCircle className="h-5 w-5 text-red-600" />
                    Rejected ({rejectedRequests.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {rejectedRequests.map((request) => (
                      <Card key={request.id} className="nepal-card opacity-75">
                        <div className="relative">
                          {getImageUrl(request.image) ? (
                            <img
                              src={getImageUrl(request.image)!}
                              alt={request.title || 'Request'}
                              className="w-full h-48 object-cover rounded-t-lg"
                            />
                          ) : (
                            <div className="w-full h-48 bg-muted flex items-center justify-center rounded-t-lg">
                              <ImageIcon className="h-12 w-12 text-muted-foreground opacity-50" />
                            </div>
                          )}
                          <Badge className={`absolute top-3 right-3 capitalize ${getStatusBadge(request.status)}`}>
                            {request.status}
                          </Badge>
                        </div>

                        <CardHeader>
                          <CardTitle className="text-lg line-clamp-2">
                            {request.title || '(No title)'}
                          </CardTitle>
                        </CardHeader>

                        <CardContent>
                          <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                            {request.description || '(No description)'}
                          </p>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span className="text-muted-foreground">{request.name}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              <span className="text-muted-foreground truncate">{request.email}</span>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {formatDate(request.created_at)}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
