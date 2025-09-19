import { Heart, Users, Award, Globe } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const About = () => {
  const values = [
    {
      icon: Heart,
      title: "Cultural Preservation",
      description: "We're dedicated to preserving Nepal's rich artisan traditions for future generations."
    },
    {
      icon: Users,
      title: "Artisan Empowerment",
      description: "Supporting skilled craftspeople with fair wages and global market access."
    },
    {
      icon: Award,
      title: "Quality Excellence",
      description: "Every piece meets our high standards for craftsmanship and authenticity."
    },
    {
      icon: Globe,
      title: "Global Connection",
      description: "Connecting Nepal's heritage with craft lovers worldwide."
    }
  ];

  const stats = [
    { number: "500+", label: "Master Artisans" },
    { number: "50+", label: "Villages Supported" },
    { number: "1,200+", label: "Unique Crafts" },
    { number: "25+", label: "Traditional Techniques" }
  ];

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Hero Section */}
        <div className="text-center space-y-6 mb-16">
          <h1 className="text-4xl lg:text-5xl font-playfair font-bold text-primary nepal-text-balance">
            Our Mission
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto nepal-text-balance">
            NepalCraft exists to celebrate, preserve, and share the extraordinary heritage of 
            Nepalese craftsmanship with the world, while empowering the artisans who keep 
            these traditions alive.
          </p>
        </div>

        {/* Story Section */}
        <div className="space-y-8 mb-16">
          <h2 className="text-3xl font-playfair font-bold text-primary text-center">
            Our Story
          </h2>
          
          <div className="prose prose-lg max-w-none text-muted-foreground">
            <p className="text-center nepal-text-balance">
              Founded with a deep respect for Nepal's cultural heritage, NepalCraft emerged from 
              a simple observation: the world's most beautiful handcrafted items often remain 
              hidden in remote villages, while the master artisans who create them struggle 
              to reach global markets.
            </p>
            
            <p className="text-center nepal-text-balance">
              We bridge this gap by partnering directly with artisan communities across Nepal, 
              from the bustling streets of Kathmandu to the remote mountain villages of the 
              Himalayas. Each partnership is built on trust, fair trade principles, and a 
              shared commitment to preserving traditional techniques that have been passed 
              down through generations.
            </p>
          </div>
        </div>

        {/* Values Grid */}
        <div className="mb-16">
          <h2 className="text-3xl font-playfair font-bold text-primary text-center mb-8">
            Our Values
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            {values.map((value, index) => (
              <Card key={index} className="nepal-card">
                <CardContent className="p-6 text-center space-y-4">
                  <div className="inline-flex p-3 rounded-full nepal-gradient">
                    <value.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-playfair font-semibold text-primary">
                    {value.title}
                  </h3>
                  <p className="text-muted-foreground nepal-text-balance">
                    {value.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Stats Section */}
        <div className="nepal-warm-gradient rounded-2xl p-8 mb-16">
          <h2 className="text-3xl font-playfair font-bold text-primary text-center mb-8">
            Our Impact
          </h2>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="text-center space-y-2">
                <div className="text-3xl lg:text-4xl font-bold text-primary">
                  {stat.number}
                </div>
                <div className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Vision Section */}
        <div className="text-center space-y-6">
          <h2 className="text-3xl font-playfair font-bold text-primary">
            Our Vision
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto nepal-text-balance">
            We envision a world where traditional craftsmanship thrives alongside modern innovation, 
            where artisan communities are empowered and prosperous, and where every handcrafted 
            piece tells a story that connects cultures and preserves heritage for generations to come.
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;