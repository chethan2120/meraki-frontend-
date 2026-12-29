"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight } from "@/components/ui/Icons";

const SECONDS = 6;

/**
 * Shown instead of a blank "Application error" page when something on a page breaks.
 * It can happen at any moment, even just after a payment, so it makes no claim about money: it points to My account.
 */
export default function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const [left, setLeft] = useState(SECONDS);
  const [stay, setStay] = useState(false);

  useEffect(() => {
    console.error(error);
  }, [error]);

  useEffect(() => {
    if (stay) return;
    if (left <= 0) {
      router.replace("/");
      return;
    }
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left, stay, router]);

  return (
    <section className="container-lux grid min-h-[70vh] place-items-center py-16 text-center">
      <div className="max-w-xl">
        <span aria-hidden className="stripes stripe-band mx-auto block w-28" />
        <h1 className="display t-2 mt-8 text-balance">
          Something went <em>wrong</em>
        </h1>
        <p className="mx-auto mt-5 max-w-md text-ink-soft">
          Sorry, this page stopped working. If you were paying, look in <Link href="/account#account-orders" className="ulink text-ink">My orders</Link> before you try again.
          {stay ? "" : ` Taking you to the home page in ${Math.max(left, 0)} seconds.`}
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            Go to home now <ArrowRight size={15} />
          </Link>
          <button
            onClick={() => {
              setStay(true);
              reset();
            }}
            className="btn btn-outline"
          >
            Try this page again
          </button>
        </div>
      </div>
    </section>
  );
}
