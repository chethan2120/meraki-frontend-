import { ShopFallback } from "@/components/shop/ShopFallback";

/**
 * The shop is drawn for each visit (its title follows the filters in the address), so a click
 * through to it shows this outline at once while the page arrives. It sits in the (all) route group
 * so that it covers /shop alone: wrapped in it, /shop/category/… pages could no longer answer with
 * a real redirect or 404 (the response would already have started).
 */
export default function ShopLoading() {
  return <ShopFallback />;
}
