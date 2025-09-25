import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Sparkles, Brain, CheckCircle, Star, Users, Award, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { postExpertQuiz, ExpertQuizAnswers, ExpertQuizResponse, ProductWithConfidence, productImageSrc } from '@/lib/api';

interface QuestionOption {
  id: string;
  text: string;
  description?: string;
}

interface Question {
  id: number;
  question: string;
  options: QuestionOption[];
}

export default function Quiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<ExpertQuizAnswers>({
    style: 'traditional',
    budget: 'low',
    interest: 'fashion',
    eco_friendly: 'no',
    gift_purpose: 'no',
    artisan_support: 'no'
  });
  const [showResults, setShowResults] = useState(false);
  const [recommendations, setRecommendations] = useState<ProductWithConfidence[]>([]);
  const [reasoning, setReasoning] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const questions: Question[] = [
    {
      id: 0,
      question: 'What style appeals to you most?',
      options: [
        { 
          id: 'traditional', 
          text: 'Traditional Handicrafts', 
          description: 'Authentic cultural pieces with heritage value'
        },
        { 
          id: 'modern', 
          text: 'Modern Contemporary', 
          description: 'Contemporary designs with a fresh perspective'
        },
      ],
    },
    {
      id: 1,
      question: 'What is your budget range?',
      options: [
        { 
          id: 'low', 
          text: 'Budget Friendly', 
          description: 'Under Rs 1,000 - Great value pieces'
        },
        { 
          id: 'medium', 
          text: 'Mid Range', 
          description: 'Rs 1,000 - Rs 5,000 - Quality craftsmanship'
        },
        { 
          id: 'high', 
          text: 'Premium', 
          description: 'Above Rs 5,000 - Exclusive masterpieces'
        },
      ],
    },
    {
      id: 2,
      question: 'What interests you most?',
      options: [
        { 
          id: 'fashion', 
          text: 'Fashion & Clothing', 
          description: 'Traditional wear, accessories, and textiles'
        },
        { 
          id: 'home', 
          text: 'Home Decoration', 
          description: 'Beautiful pieces to enhance your living space'
        },
        { 
          id: 'art', 
          text: 'Art & Paintings', 
          description: 'Cultural artwork and decorative pieces'
        },
        { 
          id: 'jewelry', 
          text: 'Jewelry & Accessories', 
          description: 'Elegant ornaments and personal accessories'
        },
      ],
    },
    {
      id: 3,
      question: 'Do you prefer eco-friendly products?',
      options: [
        { 
          id: 'yes', 
          text: 'Yes, Sustainability Matters', 
          description: 'I value environmentally conscious choices'
        },
        { 
          id: 'no', 
          text: 'Not a Priority', 
          description: 'I focus on quality and design first'
        },
      ],
    },
    {
      id: 4,
      question: 'Are you looking for a gift?',
      options: [
        { 
          id: 'yes', 
          text: 'Yes, for Someone Special', 
          description: 'Perfect gifts for loved ones'
        },
        { 
          id: 'no', 
          text: 'No, for Myself', 
          description: 'Personal treasures for my collection'
        },
      ],
    },
    {
      id: 5,
      question: 'Do you want to support local artisans?',
      options: [
        { 
          id: 'yes', 
          text: 'Yes, Support Communities', 
          description: 'I want to help preserve traditional crafts'
        },
        { 
          id: 'no', 
          text: 'Quality First', 
          description: 'I prioritize craftsmanship and design'
        },
      ],
    },
  ];

  const handleAnswer = (optionId: string) => {
    const questionId = questions[currentQuestion].id;
    const updatedAnswers = { ...answers };

    // Map question ID to answer field
    switch (questionId) {
      case 0:
        updatedAnswers.style = optionId as 'traditional' | 'modern';
        break;
      case 1:
        updatedAnswers.budget = optionId as 'low' | 'medium' | 'high';
        break;
      case 2:
        updatedAnswers.interest = optionId as 'fashion' | 'home' | 'art' | 'jewelry';
        break;
      case 3:
        updatedAnswers.eco_friendly = optionId as 'yes' | 'no';
        break;
      case 4:
        updatedAnswers.gift_purpose = optionId as 'yes' | 'no';
        break;
      case 5:
        updatedAnswers.artisan_support = optionId as 'yes' | 'no';
        break;
    }

    setAnswers(updatedAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // All questions answered, get expert recommendations
      getExpertRecommendations(updatedAnswers);
    }
  };

  const getExpertRecommendations = async (quizAnswers: ExpertQuizAnswers) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response: ExpertQuizResponse = await postExpertQuiz(quizAnswers, 8);
      setRecommendations(response.recommendations);
      setReasoning(response.reasoning);
      setConfidence(response.confidence);
      setShowResults(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get recommendations');
      setShowResults(true);
    } finally {
      setIsLoading(false);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setAnswers({
      style: 'traditional',
      budget: 'low',
      interest: 'fashion',
      eco_friendly: 'no',
      gift_purpose: 'no',
      artisan_support: 'no'
    });
    setShowResults(false);
    setRecommendations([]);
    setReasoning('');
    setConfidence(0);
    setError(null);
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  if (showResults) {
    return (
      <div className="min-h-screen bg-muted/30">
        {/* Hero Section */}
        <section className="relative py-20 lg:py-24">
          <div className="container mx-auto px-4">
            <div className="text-center space-y-6 mb-12">
              <div className="flex items-center justify-center gap-3">
                <div className="p-3 rounded-full bg-primary/10">
                  <Brain className="h-8 w-8 text-primary" />
                </div>
                <h1 className="text-4xl lg:text-5xl font-playfair font-bold text-primary nepal-text-balance">
                  Your Expert Recommendations
                </h1>
              </div>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto nepal-text-balance">
                Our expert system has analyzed your preferences to find the perfect crafts for you
              </p>
            </div>

            {/* Expert Analysis Card */}
            <div className="max-w-4xl mx-auto mb-12">
              <Card className="nepal-card border-primary/20">
                <CardHeader className="text-center pb-4">
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Sparkles className="h-6 w-6 text-primary" />
                    <CardTitle className="text-2xl font-playfair text-primary">Expert Analysis</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-primary/5 rounded-lg p-6 text-center">
                    <p className="text-lg text-primary font-medium mb-4">{reasoning}</p>
                    <div className="flex items-center justify-center gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary"></div>
                        <span className="text-muted-foreground">Confidence: {Math.round(confidence * 100)}%</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-secondary"></div>
                        <span className="text-muted-foreground">{recommendations.length} products recommended</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="text-center py-16">
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <div className="space-y-2">
                    <h3 className="text-xl font-playfair font-semibold text-primary">Analyzing Your Preferences</h3>
                    <p className="text-muted-foreground">Our expert system is finding the perfect crafts for you...</p>
                  </div>
                </div>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="text-center py-16">
                <div className="max-w-md mx-auto space-y-4">
                  <div className="p-4 rounded-full bg-destructive/10 w-fit mx-auto">
                    <Brain className="h-8 w-8 text-destructive" />
                  </div>
                  <h3 className="text-xl font-playfair font-semibold text-primary">Oops! Something went wrong</h3>
                  <p className="text-muted-foreground">{error}</p>
                  <Button onClick={resetQuiz} className="nepal-gradient">
                    Try Again
                  </Button>
                </div>
              </div>
            )}

            {/* Recommendations */}
            {!isLoading && !error && (
              <div className="space-y-8">
                {recommendations.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="max-w-md mx-auto space-y-4">
                      <div className="p-4 rounded-full bg-muted w-fit mx-auto">
                        <Brain className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-xl font-playfair font-semibold text-primary">No Perfect Match Found</h3>
                      <p className="text-muted-foreground mb-6">
                        We couldn't find products that match your exact preferences. Try adjusting your answers.
                      </p>
                      <Button onClick={resetQuiz} variant="outline">
                        Take Quiz Again
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="text-center mb-8">
                      <h2 className="text-3xl font-playfair font-bold text-primary mb-2">Recommended for You</h2>
                      <p className="text-muted-foreground">Handpicked based on your preferences</p>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {recommendations.map((product) => (
                        <Link
                          key={product.id}
                          to={`/product/${product.id}`}
                          className="group nepal-card hover:nepal-hover-lift"
                        >
                          <div className="aspect-square rounded-t-lg overflow-hidden mb-4">
                            <img
                              src={productImageSrc(product)}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder.svg"; }}
                            />
                          </div>
                          
                          <div className="p-6 space-y-3">
                            {/* Category and Confidence */}
                            <div className="flex justify-between items-center">
                              <Badge variant="secondary" className="text-xs">
                                {product.category?.name}
                              </Badge>
                              <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1">
                                  <Star className="h-3 w-3 text-yellow-500 fill-current" />
                                  <span className="text-xs text-muted-foreground">{product.rating}</span>
                                </div>
                                <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                                  {Math.round(product.confidence * 100)}%
                                </Badge>
                              </div>
                            </div>

                            {/* Product Name */}
                            <h3 className="font-playfair font-semibold text-lg text-primary line-clamp-2 group-hover:text-secondary transition-colors">
                              {product.name}
                            </h3>

                            {/* Description */}
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {product.description}
                            </p>

                            {/* Price */}
                            <div className="flex items-center justify-between pt-2">
                              <span className="text-lg font-bold text-primary">Rs {product.price}</span>
                              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
              <Button variant="outline" size="lg" onClick={resetQuiz} className="px-8">
                Take Quiz Again
              </Button>
              <Button size="lg" className="nepal-gradient px-8" asChild>
                <Link to="/shop">
                  Browse All Products
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-6 mb-12">
            <div className="flex items-center justify-center gap-3">
              <div className="p-3 rounded-full bg-primary/10">
                <Brain className="h-8 w-8 text-primary" />
              </div>
              <h1 className="text-4xl lg:text-5xl font-playfair font-bold text-primary nepal-text-balance">
                Expert Craft Finder
              </h1>
            </div>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto nepal-text-balance">
              Answer a few questions and our expert system will recommend the perfect crafts for you
            </p>
          </div>

          {/* Progress Section */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-medium text-primary">
                Question {currentQuestion + 1} of {questions.length}
              </span>
              <span className="text-sm text-muted-foreground">
                {Math.round(progress)}% Complete
              </span>
            </div>
            <Progress value={progress} className="h-3 bg-muted" />
          </div>

          {/* Question Card */}
          <div className="max-w-3xl mx-auto">
            <Card className="nepal-card">
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl lg:text-3xl font-playfair text-primary nepal-text-balance">
                  {questions[currentQuestion].question}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {questions[currentQuestion].options.map((option) => (
                  <Button
                    key={option.id}
                    variant="outline"
                    className="w-full p-6 h-auto text-left justify-start hover:nepal-gradient hover:text-white group border-2 hover:border-primary/50 transition-all duration-300"
                    onClick={() => handleAnswer(option.id)}
                  >
                    <div className="flex-1 space-y-1">
                      <div className="font-semibold text-base">{option.text}</div>
                      {option.description && (
                        <div className="text-sm opacity-80 group-hover:opacity-100">
                          {option.description}
                        </div>
                      )}
                    </div>
                    <ArrowRight className="ml-4 h-5 w-5 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1" />
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Navigation */}
            <div className="flex justify-between items-center mt-8">
              <Button
                variant="ghost"
                onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                disabled={currentQuestion === 0}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </Button>
              
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="flex gap-1">
                  {Array.from({ length: questions.length }, (_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        i <= currentQuestion ? 'bg-primary' : 'bg-muted'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}