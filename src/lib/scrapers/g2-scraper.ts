import axios from 'axios';
import * as cheerio from 'cheerio';
import type { Review, ScraperResult } from './types';

export async function scrapeG2Reviews(url: string, maxReviews = 10): Promise<ScraperResult> {
  try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
          'Accept-Language': 'en-US,en;q=0.9',
          'Accept-Encoding': 'gzip, deflate, br',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1',
          'Sec-Fetch-Dest': 'document',
          'Sec-Fetch-Mode': 'navigate',
          'Sec-Fetch-Site': 'none',
          'Sec-Fetch-User': '?1',
          'sec-ch-ua': '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
          'sec-ch-ua-mobile': '?0',
          'sec-ch-ua-platform': '"Windows"',
          'Cache-Control': 'max-age=0',
        },
        timeout: 20000,
        maxRedirects: 5,
        validateStatus: (status) => status < 500,
      });

      const $ = cheerio.load(response.data);
      const reviews: Review[] = [];

      console.log('HTML length:', response.data.length);
      console.log('Found review containers:', $('[itemprop="review"]').length);

      $('[itemprop="review"]').each((index, element) => {
        if (index >= maxReviews) return false;

        const $element = $(element);
        
        const author = $element.find('[itemprop="author"] [itemprop="name"]').text().trim() || 
                       $element.find('.reviewer-name').text().trim() ||
                       'Anonymous';
        
        const ratingValue = $element.find('[itemprop="ratingValue"]').attr('content') ||
                           $element.find('[itemprop="ratingValue"]').text().trim();
        const rating = ratingValue ? parseFloat(ratingValue) : 0;
        
        const title = $element.find('[itemprop="name"]').first().text().trim() ||
                     $element.find('h3').text().trim();
        
        const content = $element.find('[itemprop="reviewBody"]').text().trim() ||
                       $element.find('.review-text').text().trim() ||
                       $element.find('p').first().text().trim();
        
        const date = $element.find('[itemprop="datePublished"]').attr('content') ||
                    $element.find('time').text().trim() ||
                    '';

        const verified = $element.find('[data-verified="true"]').length > 0 ||
                        $element.text().toLowerCase().includes('verified');

        console.log('Review:', { author, rating, title: title?.substring(0, 30), contentLength: content.length });

        if (content && content.length > 10) {
          reviews.push({
            author,
            rating,
            title: title || undefined,
            content,
            date: date || undefined,
            verified,
          });
        }
      });

    return {
      success: true,
      data: reviews,
      totalReviews: reviews.length,
      source: 'g2',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to scrape G2 reviews',
      source: 'g2',
    };
  }
}
