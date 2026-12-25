"use client";

import Link from "next/link";
import { ArrowRight } from "@/components/ui/Icons";

export default function ProductError() {
  return (
    <section className="container-lux grid min-h-[64vh] place-items-center py-24 text-center">
      <div>
        <span aria-hidden className="stripes mx-auto mb-10 block h-2.5 w-16 [--stripe:4px]" />
        <h1 className="display t-2">Could not load this product.</h1>
        <p className="lead mx-auto mt-5 max-w-md">We couldn&apos;t load this product. Check your connection and try again.</p>
        <Link href="/shop" className="btn btn-primary mt-10">Back to shop <ArrowRight size={14} /></Link>
      </div>
    </section>
  );
}
