import Link from "next/link";
import { ArrowRight } from "@/components/ui/Icons";

export default function ProductNotFound() {
  return (
    <section className="container-lux grid min-h-[64vh] place-items-center py-24 text-center">
      <div>
        <span aria-hidden className="stripes mx-auto mb-10 block h-2.5 w-16 [--stripe:4px]" />
        <p className="eyebrow">Shop</p>
        <h1 className="display t-2 mt-5">Product not found.</h1>
        <p className="lead mx-auto mt-5 max-w-md">Try going back to the shop.</p>
        <Link href="/shop" className="btn btn-primary mt-10">Back to shop <ArrowRight size={14} /></Link>
      </div>
    </section>
  );
}
