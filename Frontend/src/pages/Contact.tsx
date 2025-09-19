import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const Contact = () => {
  const contactInfo = [
    {
      icon: Mail,
      label: "Email",
      value: "hello@nepalcraft.com",
      link: "mailto:hello@nepalcraft.com"
    },
    {
      icon: Phone,
      label: "Phone",
      value: "+977 1-4567890",
      link: "tel:+97714567890"
    },
    {
      icon: MapPin,
      label: "Address",
      value: "Kathmandu, Nepal",
      link: "#"
    },
    {
      icon: Clock,
      label: "Hours",
      value: "Mon-Fri 9AM-6PM NPT",
      link: "#"
    }
  ];

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center space-y-4 mb-12">
          <h1 className="text-4xl font-playfair font-bold text-primary">
            Get in Touch
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto nepal-text-balance">
            Have questions about our crafts or want to learn more about our artisan partners? 
            We'd love to hear from you.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <Card className="nepal-card">
            <CardHeader>
              <CardTitle className="text-2xl font-playfair text-primary">
                Send us a Message
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    First Name
                  </label>
                  <Input placeholder="Your first name" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Last Name
                  </label>
                  <Input placeholder="Your last name" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Email
                </label>
                <Input type="email" placeholder="your.email@example.com" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Subject
                </label>
                <Input placeholder="What's this about?" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Message
                </label>
                <Textarea
                  placeholder="Tell us more about how we can help you..."
                  rows={6}
                />
              </div>

              <Button className="w-full nepal-gradient">
                Send Message
              </Button>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-playfair font-bold text-primary mb-6">
                Contact Information
              </h2>
              
              <div className="space-y-4">
                {contactInfo.map((item, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="p-3 rounded-full bg-muted">
                      <item.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-muted-foreground">
                        {item.label}
                      </div>
                      <a
                        href={item.link}
                        className="text-primary hover:text-secondary transition-colors"
                      >
                        {item.value}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQ Section */}
            <Card className="nepal-card">
              <CardHeader>
                <CardTitle className="text-xl font-playfair text-primary">
                  Frequently Asked
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-foreground mb-1">
                    How long does shipping take?
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    International shipping typically takes 7-14 business days.
                  </p>
                </div>
                
                <div>
                  <h4 className="font-medium text-foreground mb-1">
                    Do you offer custom orders?
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Yes! Visit our Co-Create page to submit custom requests.
                  </p>
                </div>
                
                <div>
                  <h4 className="font-medium text-foreground mb-1">
                    Are your products authentic?
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    All crafts are handmade by verified artisan partners in Nepal.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Office Hours */}
            <Card className="nepal-warm-gradient border-0">
              <CardContent className="p-6 text-center">
                <h3 className="text-lg font-playfair font-semibold text-primary mb-2">
                  Quick Response Guarantee
                </h3>
                <p className="text-sm text-muted-foreground">
                  We respond to all inquiries within 24 hours during business days.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;