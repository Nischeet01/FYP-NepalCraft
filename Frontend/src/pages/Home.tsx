import { Link } from 'react-router-dom';
import { ArrowRight, Star, Users, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { getProducts, Product, productImageSrc } from '@/lib/api';
import heroImage from '@/assets/hero-craftsmanship.jpg';

const Home = () => {
  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ['products'],
    queryFn: getProducts,
  });

  // Get first 3 products for featured section
  const featuredCrafts = products?.slice(0, 3) || [];

  const stats = [
    { icon: Users, value: '500+', label: 'Artisans' },
    { icon: Award, value: '1,200+', label: 'Crafts' },
    { icon: Star, value: '4.9', label: 'Rating' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-6xl font-playfair font-bold text-primary nepal-text-balance">
                  Celebrating Nepalese
                  <span className="block text-secondary">Craft & Culture</span>
                </h1>
                <p className="text-lg text-muted-foreground max-w-lg nepal-text-balance">
                  Discover authentic handcrafted treasures from Nepal's master artisans. 
                  Each piece tells a story of heritage, skill, and cultural pride.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" asChild className="nepal-gradient text-lg px-8">
                  <Link to="/shop">
                    Shop Now
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild className="text-lg px-8">
                  <Link to="/quiz">Take the Quiz</Link>
                </Button>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-8 pt-8">
                {stats.map((stat, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-muted">
                      <stat.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-primary">{stat.value}</div>
                      <div className="text-sm text-muted-foreground">{stat.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="aspect-square rounded-2xl overflow-hidden nepal-hover-lift">
                <img 
                  src={heroImage} 
                  alt="Master artisan creating traditional Nepalese crafts"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Crafts */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl lg:text-4xl font-playfair font-bold text-primary">
              Featured Crafts
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto nepal-text-balance">
              Handpicked treasures that showcase the finest of Nepalese craftsmanship
            </p>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading featured crafts...</p>
            </div>
          ) : featuredCrafts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No products available yet.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredCrafts.map((product) => (
                <Card key={product.id} className="nepal-card group cursor-pointer">
                  <CardContent className="p-0">
                    <Link to={`/product/${product.id}`}>
                      <div className="aspect-square rounded-t-lg mb-4 overflow-hidden">
                        <img 
                          src={productImageSrc(product)} 
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder.svg"; }}
                        />
                      </div>
                      <div className="p-6 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-secondary font-medium">
                            {product.category?.name || 'Uncategorized'}
                          </span>
                          <span className="text-lg font-bold text-primary">
                            Rs {product.price}
                          </span>
                        </div>
                        <h3 className="text-xl font-playfair font-semibold text-primary">
                          {product.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Crafted by {product.artisan_name || 'Unknown Artisan'}
                        </p>
                        <Button variant="outline" className="w-full group-hover:nepal-gradient group-hover:text-white">
                          View Details
                        </Button>
                      </div>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Button variant="outline" size="lg" asChild>
              <Link to="/shop">View All Crafts</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h2 className="text-3xl lg:text-4xl font-playfair font-bold text-primary nepal-text-balance">
              Discover Your Perfect Craft
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto nepal-text-balance">
              Take our cultural personality quiz to find crafts that resonate with your style and values
            </p>
            <Button size="lg" asChild className="nepal-gradient text-lg px-8">
              <Link to="/quiz">
                Take the Quiz
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;