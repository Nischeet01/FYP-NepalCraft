import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { getProducts, Product } from '@/lib/api';

type AnswerToCategoryMap = Record<string, string>;

// Central mapping from quiz answer ids to backend category slugs
// Easy to extend later: add another entry mapping to a new slug
const ANSWER_CATEGORY_MAP: AnswerToCategoryMap = {
  textiles: 'textiles',
  decor: 'decor',
  jewelry: 'jewelry',
  art: 'art',
};

interface QuestionOption {
  id: string;           // answer id used to map to a slug
  text: string;         // visible text
}

interface Question {
  id: number;
  question: string;
  options: QuestionOption[];
}

export default function Quiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);

  // First question determines category preference explicitly
  const questions: Question[] = [
    {
      id: 0,
      question: 'Which type of craft are you most interested in?',
      options: [
        { id: 'textiles', text: 'I like textiles' },
        { id: 'decor', text: 'I want home decor' },
        { id: 'jewelry', text: 'I prefer jewelry' },
        { id: 'art', text: 'I want traditional art' },
      ],
    },
    {
      id: 1,
      question: 'What draws you most to handcrafted items?',
      options: [
        { id: 'story', text: 'The story and cultural heritage behind them' },
        { id: 'unique', text: 'Their unique, one-of-a-kind nature' },
        { id: 'quality', text: 'Superior quality and craftsmanship' },
        { id: 'support', text: 'Supporting artisan communities' },
      ],
    },
    {
      id: 2,
      question: 'Which environment makes you feel most at peace?',
      options: [
        { id: 'mountains', text: 'Serene mountain landscapes' },
        { id: 'markets', text: 'Bustling traditional markets' },
        { id: 'workshops', text: 'Quiet artisan workshops' },
        { id: 'community', text: 'Community gathering spaces' },
      ],
    },
  ];

  const handleAnswer = (optionId: string) => {
    setAnswers({ ...answers, [currentQuestion]: optionId });
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResults(true);
    }
  };

  const selectedSlug = ANSWER_CATEGORY_MAP[answers[0]] || null;

  const { data: products, isLoading, error } = useQuery<Product[]>({
    queryKey: ['products', selectedSlug, showResults],
    queryFn: getProducts,
    enabled: showResults,
  });

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setShowResults(false);
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  if (showResults) {
    const recommended = (products || []).filter((p) =>
      selectedSlug ? p.category?.slug === selectedSlug : true
    );

    return (
      <div className="min-h-screen py-12">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center space-y-6 mb-8">
            <div className="flex items-center justify-center gap-2">
              <Sparkles className="h-6 w-6 text-secondary" />
              <h1 className="text-3xl font-playfair font-bold text-primary">Your Recommendations</h1>
            </div>
            {selectedSlug && (
              <p className="text-muted-foreground">Based on your interest in {selectedSlug}.</p>
            )}
          </div>

          {isLoading && <p className="p-4">Loading recommendations...</p>}
          {error && <p className="p-4 text-red-500">Failed to load products.</p>}

          {!isLoading && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {recommended.length === 0 && (
                <p className="col-span-full text-muted-foreground">No products found for this category.</p>
              )}
              {recommended.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="border rounded-xl p-4 bg-white shadow-sm hover:shadow-lg hover:scale-[1.02] transition-transform duration-200 block"
                >
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="rounded-lg mb-3 h-48 w-full object-cover"
                  />
                  <div className="flex justify-between items-center mb-2">
                    <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600">
                      {product.category?.name}
                    </span>
                    <span className="text-sm text-yellow-600">⭐ {product.rating}</span>
                  </div>
                  <h3 className="font-semibold text-lg mb-1">{product.name}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2 mb-2">{product.description}</p>
                  <p className="font-semibold text-green-700">Rs {product.price}</p>
                </Link>
              ))}
            </div>
          )}

          <div className="flex gap-4 justify-center mt-10">
            <Button variant="outline" size="lg" onClick={resetQuiz}>Take Quiz Again</Button>
            <Button size="lg" className="nepal-gradient" asChild>
              <Link to="/shop">
                Browse All Products
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="text-center space-y-4 mb-8">
          <h1 className="text-4xl font-playfair font-bold text-primary">Craft Finder Quiz</h1>
          <p className="text-lg text-muted-foreground nepal-text-balance">Answer a few questions to get personalized craft recommendations</p>
        </div>

        <div className="mb-8">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>Question {currentQuestion + 1} of {questions.length}</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="nepal-card">
          <CardHeader>
            <CardTitle className="text-xl font-playfair text-primary nepal-text-balance">
              {questions[currentQuestion].question}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {questions[currentQuestion].options.map((option) => (
              <Button
                key={option.id}
                variant="outline"
                className="w-full p-4 h-auto text-left justify-start hover:nepal-gradient hover:text-white group"
                onClick={() => handleAnswer(option.id)}
              >
                <span className="nepal-text-balance">{option.text}</span>
                <ArrowRight className="ml-auto h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
            ))}
          </CardContent>
        </Card>

        <div className="flex justify-between mt-8">
          <Button
            variant="ghost"
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>
          <div className="text-sm text-muted-foreground flex items-center">
            {currentQuestion + 1} / {questions.length}
          </div>
        </div>
      </div>
    </div>
  );
}