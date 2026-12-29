"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import { waLink } from "@/lib/data/site";
import { mainNav } from "./Header";
import { Logo } from "../ui/Logo";
import { SmartImage } from "../ui/SmartImage";
import { ArrowRight, CloseIcon, PlusIcon, SparkIcon, WhatsAppIcon, BagIcon, HeartIcon, UserIcon } from "../ui/Icons";
import { useLenis } from "../motion/SmoothScroll";
import { Avatar } from "../account/AvatarPicker";

const ease = [0.22, 1, 0.36, 1] as const;
const curtain = [0.76, 0, 0.24, 1] as const;

/**
 * The phone and tablet menu: a full page of paper drawn across the site, the house's links
 * set large in the serif and numbered like an index. Tablets also get a portrait at the side.
 */
export function MobileMenu() {
  const { menuOpen, setMenuOpen, account, signOut, openChat } = useStore();
  const pathname = usePathname();
  const lenis = useLenis();
  const [shopOpen, setShopOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname, setMenuOpen]);
  useEffect(() => {
    if (menuOpen) lenis?.stop(); else lenis?.start();
  }, [menuOpen, lenis]);

  const here = (href: string) => href.split(/[?#]/)[0] === pathname && !href.includes("#") && !href.includes("?");

  const accountLinks = [
    { href: "/account#account-orders", label: "My orders", icon: BagIcon },
    { href: "/account#account-wishlist", label: "Wishlist", icon: HeartIcon },
  ];

  return (
    <AnimatePresence>
      {menuOpen && (
        <motion.div
          role="dialog" aria-modal aria-label="Menu"
          data-lenis-prevent
          className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-paper xl:hidden"
          initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 100% 0% 0%)" }}
          transition={{ duration: 0.8, ease: curtain }}
        >
          <div className="grid min-h-full md:grid-cols-[minmax(0,1fr)_minmax(0,40%)]">
            <div className="flex min-h-full flex-col px-[var(--gutter)]">
              {/* bar, in step with the masthead */}
              <div className="grid h-[68px] shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-line">
                <span className="eyebrow eyebrow-ink">Menu</span>
                <Logo className="h-[44px]" sizes="96px" />
                <button onClick={() => setMenuOpen(false)} className="-mr-1 grid h-11 w-11 place-items-center justify-self-end border border-line-strong text-ink transition-colors duration-500 hover:bg-ink hover:text-paper" aria-label="Close menu">
                  <CloseIcon size={20} />
                </button>
              </div>

              <nav className="pt-4" aria-label="Phone">
                <ul>
                  {mainNav.map((item, i) => (
                    <motion.li
                      key={item.label}
                      className="border-b border-line"
                      initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.28 + i * 0.06, duration: 0.9, ease }}
                    >
                      {item.children ? (
                        <>
                          <button onClick={() => setShopOpen((v) => !v)} className="group flex w-full items-baseline gap-5 py-4 text-left" aria-expanded={shopOpen}>
                            <span className="numeral w-7 shrink-0 text-[0.95rem]">{String(i + 1).padStart(2, "0")}</span>
                            <span className="font-display text-[2.25rem] leading-none text-ink sm:text-[2.7rem]">{item.label}</span>
                            <span className={clsx("ml-auto grid h-9 w-9 shrink-0 place-items-center self-center border transition-colors duration-500", shopOpen ? "border-ink bg-ink text-paper" : "border-line-strong text-ink")}>
                              <PlusIcon size={16} className={clsx("transition-transform duration-500", shopOpen && "rotate-45")} />
                            </span>
                          </button>
                          <AnimatePresence initial={false}>
                            {shopOpen && (
                              <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.55, ease }} className="overflow-hidden pl-12">
                                <li><Link href="/shop" className="group flex items-center justify-between border-t border-line/70 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-ink">Shop everything <ArrowRight size={14} className="text-gold transition-transform duration-500 group-hover:translate-x-1" /></Link></li>
                                {item.children.map((c) => (
                                  <li key={c.href}>
                                    <Link href={c.href} className="group flex items-center justify-between border-t border-line/70 py-3">
                                      <span className="font-display text-[1.4rem] leading-tight text-ink-soft transition-colors duration-500 group-hover:text-gold-deep">{c.label}</span>
                                      <ArrowRight size={14} className="text-gold opacity-0 transition-all duration-500 group-hover:translate-x-1 group-hover:opacity-100" />
                                    </Link>
                                  </li>
                                ))}
                                <li className="h-3" />
                              </motion.ul>
                            )}
                          </AnimatePresence>
                        </>
                      ) : (
                        <Link href={item.href} aria-current={here(item.href) ? "page" : undefined} className="group flex items-baseline gap-5 py-4">
                          <span className="numeral w-7 shrink-0 text-[0.95rem]">{String(i + 1).padStart(2, "0")}</span>
                          <span className={clsx("font-display text-[2.25rem] leading-none transition-colors duration-500 group-hover:text-gold-deep sm:text-[2.7rem]", here(item.href) ? "italic text-gold-deep" : "text-ink")}>{item.label}</span>
                        </Link>
                      )}
                    </motion.li>
                  ))}
                </ul>
              </nav>

              {/* the scent quiz */}
              <motion.button
                initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.9, ease }}
                onClick={() => openChat("quiz")}
                className="group mt-8 grid grid-cols-[84px_minmax(0,1fr)] overflow-hidden border border-line bg-champagne text-left transition-colors duration-500 hover:border-ink sm:grid-cols-[104px_minmax(0,1fr)]"
              >
                <span className="relative block min-h-[104px] overflow-hidden bg-parchment">
                  <Image src="/images/campaign/osm-square.webp" alt="" fill sizes="104px" className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-lux)] group-hover:scale-[1.06]" />
                </span>
                <span className="flex flex-col justify-center gap-1.5 px-5 py-4">
                  <span className="flex items-center gap-2 font-display text-[1.3rem] leading-tight text-ink">
                    <SparkIcon size={16} className="shrink-0 text-gold" />
                    Not sure which perfume?
                  </span>
                  <span className="text-[0.88rem] leading-snug text-ink-soft">Answer three questions and get three picks.</span>
                </span>
              </motion.button>

              {/* account and WhatsApp */}
              <motion.div
                className="mt-auto pb-8 pt-10"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75, duration: 0.8 }}
              >
                <ul className="grid grid-cols-2 gap-px border border-line bg-line">
                  {accountLinks.map((l) => (
                    <li key={l.href} className="bg-paper">
                      <Link href={l.href} className="flex h-full items-center gap-3 px-4 py-4 text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-porcelain">
                        <l.icon size={17} className="shrink-0 text-gold-deep" /> {l.label}
                      </Link>
                    </li>
                  ))}
                  {account ? (
                    <>
                      <li className="bg-paper">
                        <Link href="/account" className="flex h-full items-center gap-3 px-4 py-4 text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-porcelain">
                          <Avatar src={account.profile.avatar_url || null} name={account.profile.full_name || account.email} size={26} /> My account
                        </Link>
                      </li>
                      <li className="bg-paper">
                        <button onClick={() => { signOut(); setMenuOpen(false); }} className="flex h-full w-full items-center gap-3 px-4 py-4 text-left text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-muted transition-colors hover:bg-porcelain hover:text-ink">
                          Sign out
                        </button>
                      </li>
                    </>
                  ) : (
                    <li className="col-span-2 bg-paper">
                      <Link href="/account/login" className="flex items-center gap-3 px-4 py-4 text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-porcelain">
                        <UserIcon size={17} className="shrink-0 text-gold-deep" /> Sign in or create an account
                      </Link>
                    </li>
                  )}
                </ul>
                <a href={waLink()} target="_blank" rel="noopener" className="btn btn-outline mt-4 w-full"><WhatsAppIcon size={18} /> WhatsApp</a>
              </motion.div>
            </div>

            {/* tablets: a portrait beside the index */}
            <div className="relative hidden border-l border-line bg-porcelain md:block">
              <div className="sticky top-0 flex h-svh flex-col justify-center gap-8 p-8 lg:p-12">
                <div className="frame-marks">
                  <motion.div
                    className="relative aspect-[4/5] w-full overflow-hidden"
                    initial={{ clipPath: "inset(0% 0% 100% 0%)" }} animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                    transition={{ delay: 0.35, duration: 1.2, ease: curtain }}
                  >
                    <SmartImage
                      src="/images/editorial/midnight-saffron.webp"
                      alt="A bottle of Midnight Saffron with its striped label and blue bow, on dark wood among blue flowers"
                      sizes="40vw"
                      className="h-full w-full"
                    />
                    <Link href="/product/spice-meets-sophistication" className="group absolute bottom-0 left-0 flex items-center gap-4 bg-porcelain py-4 pr-6">
                      <span aria-hidden className="stripes h-8 w-3 [--stripe:3px]" />
                      <span className="name-caps text-[0.92rem]">Midnight Saffron</span>
                      <ArrowRight size={15} className="text-gold transition-transform duration-500 group-hover:translate-x-1" />
                    </Link>
                  </motion.div>
                </div>
                <motion.p
                  className="font-display text-[1.7rem] italic leading-none text-gold-deep"
                  initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.9, ease }}
                >
                  Crafted with soul
                </motion.p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
