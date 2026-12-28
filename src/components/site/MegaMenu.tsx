import { Link } from "@tanstack/react-router";
import { brands, departments, navTree, type DepartmentSlug, IMG } from "@/lib/catalog";

/** `reparto`: pannello completo di un reparto, aperto dalle voci Donna / Uomo / Bambino. */
export type MegaKey = "reparto" | "abbigliamento" | "calzature" | "accessori" | "brand" | "promo";

const link = "py-1.5 text-sm text-foreground underline-offset-4 hover:underline";
const heading =
  "mb-1 block border-b border-border pb-2 text-sm font-bold uppercase tracking-[0.08em] underline-offset-4 hover:underline";

export function MegaMenu({
  active,
  department,
  onNavigate,
}: {
  active: MegaKey;
  department: DepartmentSlug;
  onNavigate: () => void;
}) {
  const depImage =
    department === "donna" ? IMG.catDonna : department === "uomo" ? IMG.catUomo : IMG.catBambino;

  if (active === "reparto") {
    const label = departments.find((d) => d.slug === department)?.label ?? department;
    return (
      <Panel>
        <div className="flex w-44 shrink-0 flex-col">
          <Link
            to="/reparto/$slug"
            params={{ slug: department }}
            onClick={onNavigate}
            className={heading}
          >
            {label}
          </Link>
          <Link
            to="/categoria/$slug"
            params={{ slug: department }}
            search={{ novita: "1" }}
            onClick={onNavigate}
            className={link}
          >
            Novità
          </Link>
          <Link
            to="/categoria/$slug"
            params={{ slug: department }}
            onClick={onNavigate}
            className={link}
          >
            Tutti i prodotti
          </Link>
          <Link
            to="/categoria/$slug"
            params={{ slug: department }}
            search={{ sconto: "1" }}
            onClick={onNavigate}
            className={`${link} font-semibold text-sale`}
          >
            Promozioni
          </Link>
          <Link to="/brand" onClick={onNavigate} className={link}>
            Brand
          </Link>
        </div>
        <div className="grid flex-1 grid-cols-3 gap-x-8">
          {navTree[department].map((g) => (
            <div key={g.slug} className="flex flex-col">
              <Link
                to="/categoria/$slug"
                params={{ slug: department }}
                search={{ cat: g.slug }}
                onClick={onNavigate}
                className={heading}
              >
                {g.label}
              </Link>
              {g.items.map((i) => (
                <Link
                  key={i.slug}
                  to="/categoria/$slug"
                  params={{ slug: department }}
                  search={{ cat: i.slug }}
                  onClick={onNavigate}
                  className={link}
                >
                  {i.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <Visual
          image={depImage}
          label="Nuova stagione"
          title={`Novità ${label.toLowerCase()}`}
          to={{ to: "/categoria/$slug", params: { slug: department }, search: { novita: "1" } }}
          onNavigate={onNavigate}
        />
      </Panel>
    );
  }

  if (active === "brand") {
    return (
      <Panel>
        <div className="grid flex-1 grid-cols-4 gap-x-8 gap-y-2">
          {brands.slice(0, 16).map((b) => (
            <Link
              key={b.slug}
              to="/brand/$slug"
              params={{ slug: b.slug }}
              onClick={onNavigate}
              className={link}
            >
              {b.name}
            </Link>
          ))}
          <Link
            to="/brand"
            onClick={onNavigate}
            className="py-1.5 text-sm font-semibold underline underline-offset-4"
          >
            Vedi tutti i brand
          </Link>
        </div>
        <Visual
          image={IMG.editorial}
          label="Brand del mese"
          title="Peuterey"
          to={{ to: "/brand/$slug", params: { slug: "peuterey" } }}
          onNavigate={onNavigate}
        />
      </Panel>
    );
  }

  if (active === "promo") {
    return (
      <Panel>
        <div className="flex-1 space-y-2">
          <Link
            to="/promo/$slug"
            params={{ slug: "promo-autunno" }}
            onClick={onNavigate}
            className="block py-1.5 text-sm font-semibold text-sale"
          >
            Promo d’autunno — fino al −40%
          </Link>
          <Link
            to="/categoria/$slug"
            params={{ slug: department }}
            search={{ sconto: "1" }}
            onClick={onNavigate}
            className={`block ${link}`}
          >
            Tutti i prodotti in promozione
          </Link>
          <Link
            to="/categoria/$slug"
            params={{ slug: department }}
            search={{ sconto: "1", sort: "sconto" }}
            onClick={onNavigate}
            className={`block ${link}`}
          >
            Sconti maggiori
          </Link>
        </div>
        <Visual
          image={IMG.promoAutunno}
          label="Promo d'autunno"
          title="Capispalla selezionati"
          to={{ to: "/promo/$slug", params: { slug: "promo-autunno" } }}
          onNavigate={onNavigate}
        />
      </Panel>
    );
  }

  const group = navTree[department].find((g) => g.slug === active);
  if (!group) return null;

  return (
    <Panel>
      <div className="grid flex-1 grid-cols-4 gap-x-8 gap-y-1">
        <Link
          to="/categoria/$slug"
          params={{ slug: department }}
          search={{ cat: group.slug }}
          onClick={onNavigate}
          className="col-span-4 pb-2 text-sm font-semibold underline underline-offset-4"
        >
          Tutto {group.label.toLowerCase()} {department}
        </Link>
        {group.items.map((i) => (
          <Link
            key={i.slug}
            to="/categoria/$slug"
            params={{ slug: department }}
            search={{ cat: i.slug }}
            onClick={onNavigate}
            className={link}
          >
            {i.label}
          </Link>
        ))}
      </div>
      <Visual
        image={depImage}
        label="Nuova stagione"
        title="Autunno / Inverno 2026"
        to={{ to: "/categoria/$slug", params: { slug: department }, search: { novita: "1" } }}
        onNavigate={onNavigate}
      />
    </Panel>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-t border-border bg-background shadow-[0_12px_24px_-16px_rgba(0,0,0,0.25)]">
      <div className="container-mb flex gap-10 py-7">{children}</div>
    </div>
  );
}

function Visual({
  image,
  label,
  title,
  to,
  onNavigate,
}: {
  image: string;
  label: string;
  title: string;
  to: { to: string; params?: Record<string, string>; search?: Record<string, string> };
  onNavigate: () => void;
}) {
  return (
    <Link
      to={to.to}
      params={to.params as never}
      search={to.search as never}
      onClick={onNavigate}
      className="group relative hidden w-64 shrink-0 self-start overflow-hidden xl:block"
    >
      <img
        src={image}
        alt=""
        width={512}
        height={320}
        loading="lazy"
        className="h-40 w-full object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/80 to-transparent p-3">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-background/90">
          {label}
        </div>
        <div className="text-sm font-semibold text-background">{title}</div>
      </div>
    </Link>
  );
}
