import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCategoryTiles, getProducts } from "@/lib/api";
import { ProductCard } from "@/components/shop/ProductCard";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { PageHero } from "@/components/ui/PageHero";
import { Stagger, StaggerItem, Reveal } from "@/components/motion/Reveal";
import { ArrowRight } from "@/components/ui/Icons";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const tile = (await getCategoryTiles(true)).find((t) => t.slug === slug);
  return { title: tile ? tile.label : "Category" };
}

/** An admin category tile that lists hand-picked products (brief 3.7). */
export default async function CategoryPage({ params }: { params: Params }) {
  const { slug } = await params;
  const tile = (await getCategoryTiles(true)).find((t) => t.slug === slug);
  if (!tile) notFound();
  if (tile.kind !== "product_list") redirect(tile.href);

  const list = (await getProducts()).filter((p) => p.homepage_category_tile_id === tile.id);

  return (
    <>
      <PageHero
        band={false}
        title={tile.label}
        crumbs={<Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: tile.label }]} />}
        intro={<span className="text-[0.66rem] font-semibold uppercase tracking-[0.26em] text-muted">{`${list.length} ${list.length === 1 ? "product" : "products"}`}</span>}
        actions={<Link href="/shop" className="link-lux">Filter the whole shop <ArrowRight size={14} /></Link>}
      />
      <section className="container-lux">
        <div className="border-t border-line pt-12 md:pt-16">
          {list.length ? (
            <Stagger className="grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-7 lg:gap-y-20 xl:grid-cols-4">
              {list.map((p, i) => (
                <StaggerItem key={p.id}>
                  <ProductCard product={p} priority={i < 4} sizes="(max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 24vw" />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <Reveal className="py-20 text-center md:py-28">
              <span aria-hidden className="stripes mx-auto mb-10 block h-2.5 w-16 [--stripe:4px]" />
              <p className="mx-auto max-w-xl font-display text-[clamp(1.5rem,2.4vw,2.2rem)] leading-snug text-ink">
                {tile.empty_message || "No products in this category yet."}
              </p>
              <Link href="/shop" className="btn btn-primary mt-10">Filter the whole shop</Link>
            </Reveal>
          )}
        </div>
      </section>
    </>
  );
}
