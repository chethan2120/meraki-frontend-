/**
 * Customer reviews for the home page.
 *
 * The client has not confirmed any reviews, and the brief forbids inventing them (no reviews,
 * ratings or customer counts that are not in the brief), so there are none here and the home
 * page's Reviews section renders nothing.
 *
 * TODO(supabase): once the client collects real, approved reviews, read them here, for example
 * from a `reviews` table filtered on `is_approved = true`, newest first. Only show a rating when
 * the row has one; never fill in a default.
 */
export interface Review {
  id: string;
  author_name: string;
  /** Where the customer is from, as they gave it. */
  city: string | null;
  /** The product the review is about, when there is one: it links to /product/[slug]. */
  product_slug: string | null;
  product_name: string | null;
  body: string;
  /** 1 to 5, only when the customer gave one. */
  rating: number | null;
  created_at: string;
}

export async function getReviews(): Promise<Review[]> {
  return [];
}
