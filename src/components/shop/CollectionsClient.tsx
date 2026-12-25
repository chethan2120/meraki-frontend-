"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { linksToLiveType } from "@/lib/catalog";
import { SparkIcon } from "../ui/Icons";

const LEGACY: Record<string, string> = {
  "#section-fragrances": "/shop?type=perfume",
  // soaps and candles are off the website for now: their old links open the whole shop
  "#section-soaps": linksToLiveType("/shop?type=soaps") ? "/shop?type=soaps" : "/shop",
  "#section-candles": linksToLiveType("/shop?type=candles") ? "/shop?type=candles" : "/shop",
  "#section-hampers": "/shop", // gift hampers are off the website
};

/** Old /collections#section-… links keep working. */
export function LegacyHashRedirect() {
  const router = useRouter();
  useEffect(() => {
    const to = LEGACY[window.location.hash];
    if (to) router.replace(to);
  }, [router]);
  return null;
}

export function QuizButton() {
  const { openChat } = useStore();
  return (
    <button type="button" onClick={() => openChat("quiz")} className="btn btn-primary">
      <SparkIcon size={15} /> Take the scent quiz
    </button>
  );
}
