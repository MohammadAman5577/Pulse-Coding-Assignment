export interface Review {
  author: string;
  rating: number;
  title?: string;
  content: string;
  date?: string;
  verified?: boolean;
}

export interface ScraperResult {
  success: boolean;
  data?: Review[];
  error?: string;
  totalReviews?: number;
  source: 'g2' | 'capterra';
}

export interface ScraperOptions {
  url: string;
  maxReviews?: number;
  includeMetadata?: boolean;
}
