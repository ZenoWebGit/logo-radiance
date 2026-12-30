import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductCarousel } from "@/components/site/ProductCarousel";
import { BrandCarousel } from "@/components/site/BrandCarousel";
import { EditorialBlock } from "@/components/site/EditorialBlock";
import { PromoBanner } from "@/components/site/PromoBanner";
import { SectionHeader } from "@/components/site/SectionHeader";
import { TrustBar } from "@/components/site/TrustBar";
import departmentUomoWide from "@/assets/department-uomo-wide.jpg";
import departmentDonnaWide from "@/assets/department-donna-wide.jpg";
import departmentBambinoWide from "@/assets/department-bambino-wide.jpg";
import departmentBambinoLandscape from "@/assets/department-bambino-landscape.jpg";
import {
  bestSellers,
  campaigns,
  categoryCopy,
  departments,
  editorialImage,
  navTree,
  newArrivals,
  productsByDepartment,
  promoProducts,
  type DepartmentSlug,
  type Product,
} from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/reparto/$slug")({
  loader: ({ params }) => {
    const dep = departments.find((d) => d.slug === params.slug);
    if (!dep) throw notFound();
    return { dep: dep.slug as DepartmentSlug, label: dep.label, image: dep.image };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Reparto non trovato — MyBrand Italia" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const title = `${loaderData.label} — novità, brand e promozioni | MyBrand Italia`;
    const description = `Scopri il reparto ${loaderData.label.toLowerCase()}: nuovi arrivi, abbigliamento, calzature, accessori e i brand più richiesti su MyBrand Italia.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: DepartmentHome,
});

/** I tre reparti hanno la stessa pagina: cambiano solo foto e testi. */
const CONTENT: Record<
  DepartmentSlug,
  { image: string; editorialImage: string; editorialTitle: string; editorialCopy: string }
> = {
  donna: {
    image: departmentDonnaWide,
    editorialImage,
    editorialTitle: "Nuovi equilibri, nuovi abbinamenti",
    editorialCopy: "Capi e accessori da combinare per la nuova stagione.",
  },
  uomo: {
    image: departmentUomoWide,
    editorialImage,
    editorialTitle: "Il guardaroba della stagione",
    editorialCopy: "Capispalla, maglieria e denim da abbinare ogni giorno.",
  },
  bambino: {
    image: departmentBambinoWide,
    editorialImage: departmentBambinoLandscape,
    editorialTitle: "Vestirsi diventa facile",
    editorialCopy: "Capi comodi per la scuola, il tempo libero e i primi freddi.",
  },
};

function DepartmentHome() {
  const { dep, label } = Route.useLoaderData();
  const { setDepartment } = useStore();

  useEffect(() => {
    setDepartment(dep);
  }, [dep, setDepartment]);

  const promo = campaigns[1]!;
  const copy = categoryCopy(dep);
  const depProducts = productsByDepartment(dep);
  const content = CONTENT[dep];
  const lower = label.toLowerCase();

  const pick = (list: Product[], fill = true) => {
    const inDep = list.filter((p) => p.department === dep);
    // catalogo demo corto: la riga si completa con altri capi dello stesso reparto, mai di un altro;
    // `fill = false` dove il titolo promette un criterio preciso (prezzi ridotti)
    const source = inDep.length >= 4 || !fill ? inDep : [...inDep, ...depProducts];
    return Array.from(new Map(source.map((p) => [p.slug, p])).values()).slice(0, 10);
  };

  /**
   * Una riga tiene il suo titolo solo se ha abbastanza capi che lo rispettano;
   * altrimenti si completa con il resto del reparto e prende un titolo neutro.
   */
  const row = (list: Product[]) => {
    const exact = pick(list, false);
    return exact.length >= 3
      ? { products: exact, exact: true }
      : { products: pick(list), exact: false };
  };
  const fresh = row(newArrivals());
  const loved = row(bestSellers());
  const reduced = pick(promoProducts(), false);

  const categoryImage = (slug: string) =>
    depProducts.find((product) => product.category === slug)?.variants[0]?.image ?? editorialImage;

  const allCats = navTree[dep].flatMap((g) => g.items);
  const quickCats = allCats.slice(0, 12);
  // in evidenza le categorie che hanno almeno un prodotto, così ogni tessera mostra un capo vero;
  // prima quelle con una foto diversa dalle altre
  const stocked = allCats.filter((c) => depProducts.some((p) => p.category === c.slug));
  const distinct = stocked.filter(
    (c, i) => !stocked.slice(0, i).some((o) => categoryImage(o.slug) === categoryImage(c.slug)),
  );
  const ordered = [...distinct, ...stocked.filter((c) => !distinct.includes(c))];
  const featuredCats = (ordered.length >= 4 ? ordered : allCats).slice(0, 4);

  const listing = { to: "/categoria/$slug", toParams: { slug: dep } };

  return (
    <SiteLayout>
      {/* APERTURA DEL REPARTO */}
      <section className="overflow-hidden bg-surface text-foreground">
        <div className="container-mb grid items-stretch lg:min-h-[480px] lg:grid-cols-12">
          <div className="flex flex-col justify-center pb-6 pt-10 lg:col-span-5 lg:py-16">
            <span className="eyebrow-wide text-muted-foreground">Nuova stagione · Reparto</span>
            <h1 className="mt-3 text-5xl font-semibold uppercase leading-none md:text-7xl md:leading-none">
              {label}
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed md:text-base">{copy.short}</p>
            <div className="mt-7 grid grid-cols-2 gap-2 md:flex md:flex-wrap">
              <Link
                to="/categoria/$slug"
                params={{ slug: dep }}
                search={{ novita: "1" }}
                className="btn-primary h-12 px-3 py-0 text-sm md:px-6"
              >
                Novità {lower}
              </Link>
              <Link
                to="/categoria/$slug"
                params={{ slug: dep }}
                className="btn-outline h-12 bg-background px-3 py-0 text-sm md:px-6"
              >
                Tutto il reparto
              </Link>
            </div>
          </div>
          <div className="relative mb-8 aspect-[1200/688] lg:col-span-7 lg:mb-0 lg:aspect-auto lg:min-h-[480px]">
            <img
              src={content.image}
              alt={label}
              width={1200}
              height={688}
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-contain"
            />
          </div>
        </div>
      </section>

      {/* Accessi rapidi alle categorie del reparto */}
      <nav aria-label={`Categorie ${label}`} className="border-b border-border bg-background">
        <div className="container-mb no-scrollbar flex gap-2 overflow-x-auto py-3 md:flex-wrap md:overflow-visible">
          {quickCats.map((c) => (
            <Link
              key={c.slug}
              to="/categoria/$slug"
              params={{ slug: dep }}
              search={{ cat: c.slug }}
              className="chip"
            >
              {c.label}
            </Link>
          ))}
        </div>
      </nav>

      <section className="bg-background py-8 md:py-12">
        <div className="container-mb">
          <SectionHeader
            eyebrow="Trova subito quello che cerchi"
            title={`Categorie ${lower}`}
            link={{ label: "Tutto il reparto", to: "/categoria/$slug", params: { slug: dep } }}
          />
          <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-4">
            {featuredCats.map((category) => (
              <Link
                key={category.slug}
                to="/categoria/$slug"
                params={{ slug: dep }}
                search={{ cat: category.slug }}
                className="group"
              >
                <img
                  src={categoryImage(category.slug)}
                  alt=""
                  width={700}
                  height={933}
                  loading="lazy"
                  className="aspect-[3/4] w-full bg-surface object-contain"
                />
                <span className="mt-2 block text-sm font-semibold uppercase tracking-[0.08em] underline-offset-4 group-hover:underline">
                  {category.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="bg-surface">
        <ProductCarousel
          eyebrow={fresh.exact ? "Appena arrivati" : "Dal reparto"}
          title={fresh.exact ? `Novità ${lower}` : `In vetrina ${lower}`}
          products={fresh.products}
          {...listing}
          toSearch={fresh.exact ? { novita: "1" } : undefined}
        />
      </div>

      <BrandCarousel />

      <div className="bg-surface">
        <ProductCarousel
          eyebrow={loved.exact ? "I più scelti" : "Dal reparto"}
          title={loved.exact ? `Best seller ${lower}` : `Da non perdere ${lower}`}
          products={loved.products}
          {...listing}
          toSearch={{ sort: "venduti" }}
        />
      </div>

      <EditorialBlock
        image={content.editorialImage}
        imageAlt={`Ispirazione outfit ${lower}`}
        eyebrow="Outfit del momento"
        title={content.editorialTitle}
        copy={content.editorialCopy}
        cta={{
          label: "Scopri la selezione",
          to: "/categoria/$slug",
          params: { slug: dep },
          search: { cat: "abbigliamento" },
        }}
      />

      {reduced.length > 0 && (
        <ProductCarousel
          eyebrow="Occasioni"
          title={`Prezzi ridotti ${lower}`}
          products={reduced}
          {...listing}
          toSearch={{ sconto: "1" }}
        />
      )}

      <PromoBanner campaign={promo} />

      <TrustBar />
    </SiteLayout>
  );
}
