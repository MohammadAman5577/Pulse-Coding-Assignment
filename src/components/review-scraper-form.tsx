'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Search, Star, CheckCircle2 } from 'lucide-react';
import type { Review } from '@/lib/scrapers/types';

export function ReviewScraperForm() {
  const [url, setUrl] = useState('');
  const [maxReviews, setMaxReviews] = useState('10');
  const [loading, setLoading] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState('');
  const [source, setSource] = useState<'g2' | 'capterra' | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setReviews([]);
    setSource(null);

    try {
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, maxReviews: parseInt(maxReviews) }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to scrape reviews');
      }

      if (data.success) {
        setReviews(data.data || []);
        setSource(data.source);
      } else {
        throw new Error(data.error || 'Failed to scrape reviews');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="url" className="text-sm font-medium">
            Product Review URL
          </label>
          <Input
            id="url"
            type="url"
            placeholder="https://www.g2.com/products/... or https://www.capterra.com/..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            className="h-12"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="maxReviews" className="text-sm font-medium">
            Maximum Reviews
          </label>
          <Input
            id="maxReviews"
            type="number"
            min="1"
            max="50"
            value={maxReviews}
            onChange={(e) => setMaxReviews(e.target.value)}
            className="h-12"
          />
        </div>
        <Button type="submit" disabled={loading} className="w-full h-12" size="lg">
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Scraping Reviews...
            </>
          ) : (
            <>
              <Search className="mr-2 h-4 w-4" />
              Scrape Reviews
            </>
          )}
        </Button>
      </form>

      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-sm text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {reviews.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">
              {reviews.length} Reviews from {source === 'g2' ? 'G2' : 'Capterra'}
            </h2>
            <Badge variant="secondary">{reviews.length} total</Badge>
          </div>
          <div className="space-y-4">
            {reviews.map((review, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg flex items-center gap-2">
                        {review.author}
                        {review.verified && (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        )}
                      </CardTitle>
                      {review.title && (
                        <CardDescription className="font-medium">
                          {review.title}
                        </CardDescription>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {review.date && (
                    <p className="text-xs text-muted-foreground">{review.date}</p>
                  )}
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed">{review.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
