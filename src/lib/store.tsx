"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  BACKEND_LIVE, getCurrentAccount, loadShippingSettings, localStore, onAccountChange, saveProfile, signOut as endSession, type Account,
} from "./api";
import type { PackScent, Product, Profile, ShippingSettings } from "./types";

export interface Toast {
  id: number;
  title: string;
  body?: string;
  action?: { label: string; href?: string; onClick?: () => void };
}

export type ChatIntent = "menu" | "quiz" | null;

interface StoreValue {
  products: Product[];
  shipping: ShippingSettings;
  ready: boolean;

  account: Account | null;
  setAccount: (a: Account | null) => void;
  /** Saves the profile and default address; rejects with a message ready to show when the store cannot save it. */
  updateProfile: (p: Profile) => Promise<void>;
  signOut: () => void;

  wishlist: string[];
  isWished: (id: string) => boolean;
  toggleWish: (p: Product, opts?: { silent?: boolean }) => boolean;
  addWish: (p: Product) => void;

  toasts: Toast[];
  toast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: number) => void;

  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  chatOpen: boolean;
  chatIntent: ChatIntent;
  openChat: (intent?: ChatIntent) => void;
  closeChat: () => void;
  /** What Buy now opened: the product, its size, and for a minis pack the perfumes chosen for it. */
  checkout: { product: Product; optionIndex: number; pack?: PackScent[] } | null;
  openCheckout: (product: Product, optionIndex: number, pack?: PackScent[]) => void;
  closeCheckout: () => void;
}

const Ctx = createContext<StoreValue | null>(null);

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside <StoreProvider>");
  return v;
}

export function StoreProvider({ products, shipping: fixedShipping, children }: { products: Product[]; shipping: ShippingSettings; children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [account, setAccountState] = useState<Account | null>(null);
  const [liveShipping, setLiveShipping] = useState<ShippingSettings | null>(null);
  const shipping = liveShipping ?? fixedShipping;
  const [wishMap, setWishMap] = useState<Record<string, string[]>>({});
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatIntent, setChatIntent] = useState<ChatIntent>(null);
  const [checkout, setCheckout] = useState<StoreValue["checkout"]>(null);
  const toastId = useRef(0);

  // Who is signed in: with the store's backend, its session (kept by Supabase in this browser, and
  // followed across tabs); without it, the sample session in localStorage.
  useEffect(() => {
    setWishMap(localStore.get<Record<string, string[]>>("wishlists", {}));
    let alive = true;
    getCurrentAccount()
      .then((a) => { if (alive) setAccountState(a); }, () => {})
      .finally(() => { if (alive) setReady(true); });
    const stop = onAccountChange((a) => setAccountState(a));
    void loadShippingSettings().then((s) => { if (alive && s) setLiveShipping(s); });
    return () => { alive = false; stop(); };
  }, []);

  const setAccount = useCallback((a: Account | null) => {
    setAccountState(a);
    if (!BACKEND_LIVE) localStore.set("session", a);
  }, []);

  const updateProfile = useCallback(async (p: Profile) => {
    if (!account) return;
    const saved = await saveProfile(account.email, p, account.profile);
    setAccount({ ...account, profile: saved });
  }, [account, setAccount]);

  const signOut = useCallback(() => {
    setAccount(null);
    void endSession();
  }, [setAccount]);

  const wishlist = useMemo(() => (account ? wishMap[account.email] ?? [] : []), [account, wishMap]);

  const writeWish = useCallback((ids: string[]) => {
    if (!account) return;
    setWishMap((m) => {
      const next = { ...m, [account.email]: ids };
      localStore.set("wishlists", next);
      return next;
    });
  }, [account]);

  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = ++toastId.current;
    setToasts((all) => [...all.slice(-2), { ...t, id }]);
    setTimeout(() => setToasts((all) => all.filter((x) => x.id !== id)), 5200);
  }, []);
  const dismissToast = useCallback((id: number) => setToasts((all) => all.filter((x) => x.id !== id)), []);

  const signInPrompt = useCallback(() => {
    toast({ title: "Sign in to wishlist", body: "Create a free account to save favourites.", action: { label: "Open sign in", href: "/account/login" } });
  }, [toast]);

  const toggleWish = useCallback((p: Product, opts?: { silent?: boolean }) => {
    if (!account) {
      signInPrompt();
      return false;
    }
    const has = wishlist.includes(p.id);
    writeWish(has ? wishlist.filter((x) => x !== p.id) : [p.id, ...wishlist]);
    if (!opts?.silent) toast(has ? { title: "Removed", body: "Taken off your wishlist." } : { title: "Saved", body: "Added to your wishlist." });
    return !has;
  }, [account, wishlist, writeWish, toast, signInPrompt]);

  const addWish = useCallback((p: Product) => {
    if (!account) return signInPrompt();
    if (!wishlist.includes(p.id)) writeWish([p.id, ...wishlist]);
    toast({
      title: "Saved to your wishlist",
      body: "Tap the heart at the top to see everything you have saved.",
      action: { label: "View wishlist", href: "/account#account-wishlist" },
    });
  }, [account, wishlist, writeWish, toast, signInPrompt]);

  const value: StoreValue = {
    products, shipping, ready,
    account, setAccount, updateProfile, signOut,
    wishlist, isWished: (id) => wishlist.includes(id), toggleWish, addWish,
    toasts, toast, dismissToast,
    searchOpen, setSearchOpen, menuOpen, setMenuOpen,
    chatOpen, chatIntent,
    openChat: (intent = "menu") => { setChatIntent(intent); setChatOpen(true); setMenuOpen(false); },
    closeChat: () => setChatOpen(false),
    checkout,
    openCheckout: (product, optionIndex, pack) => setCheckout({ product, optionIndex, pack }),
    closeCheckout: () => setCheckout(null),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/* ---------- shipping copy derived from live settings ---------- */

export function shippingCopy(s: ShippingSettings) {
  const { formatPrice } = { formatPrice: (n: number) => `₹${new Intl.NumberFormat("en-IN").format(n)}` };
  const free = !s.shipping_enabled || s.shipping_fee === 0;
  const codLimit = s.cod_limit ? formatPrice(s.cod_limit) : null;
  return {
    free,
    fee: free ? 0 : s.shipping_fee,
    feeText: free ? "Free" : formatPrice(s.shipping_fee),
    flat: free ? "Shipping is free on every order." : `Shipping is a flat ${formatPrice(s.shipping_fee)} per order.`,
    announceDelivery: free ? "Free delivery across India" : "Delivery across India in 5–7 business days",
    announceCod: !s.cod_enabled ? null : codLimit ? `Cash on delivery on orders up to ${codLimit}` : "Cash on delivery on every order",
    cod: !s.cod_enabled ? null : codLimit ? `Cash on delivery is available on orders up to ${codLimit}.` : "Cash on delivery is available on every order.",
    codYes: codLimit ? `Yes, on orders up to ${codLimit}.` : "Yes, on every order.",
    codLimit,
  };
}
