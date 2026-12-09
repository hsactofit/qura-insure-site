import type { Metadata } from "next";
import Link from "next/link";
import { Ambulance, ArrowRight, Briefcase, Building2, Car, HeartPulse, House, LockKeyhole, Plane, ShieldCheck } from "lucide-react";
import { INSURANCE_PRODUCTS } from "@/data/insurance";
import { OG_DEFAULTS, ORGANIZATION_ID, WEBSITE_ID, absoluteUrl, breadcrumbJsonLd, serializeJsonLd, PAGE_LAST_MODIFIED } from "@/lib/site";

const ICONS = { ShieldCheck, HeartPulse, Building2, Car, House, Plane, Briefcase, LockKeyhole, Ambulance };

const TITLE = "Insurance Plans We Advise On in India | Qura Insure";
const DESCRIPTION =
  "Compare term life, health, corporate, motor, home, travel, business, cyber and personal accident insurance with free, research-led advice from Qura Insure.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/insurance" },
  openGraph: { ...OG_DEFAULTS, type: "website", url: "/insurance", title: TITLE, description: DESCRIPTION },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": absoluteUrl("/insurance"),
      url: absoluteUrl("/insurance"),
      name: TITLE,
      description: DESCRIPTION,
      isPartOf: { "@id": WEBSITE_ID },
      publisher: { "@id": ORGANIZATION_ID },
      dateModified: PAGE_LAST_MODIFIED["/insurance"],
      mainEntity: {
        "@type": "ItemList",
        itemListElement: INSURANCE_PRODUCTS.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.name,
          url: absoluteUrl(`/insurance/${p.slug}`),
        })),
      },
    },
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Insurance", path: "/insurance" },
    ]),
  ],
};

export default function InsuranceIndexPage() {
  return (
    <div className="bg-bg-main text-primary">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <section className="pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <span className="text-sm font-bold uppercase tracking-[.2em] text-secondary">Insurance</span>
          <h1 className="mt-5 max-w-4xl text-[clamp(2.2rem,6vw,4.25rem)] font-semibold leading-[1.04] tracking-[-.045em]">
            Insurance, <span className="font-brand-emphasis text-secondary">explained before you buy.</span>
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-text-muted">
            Qura Insure is an IRDAI-registered insurance advisory in India. Pick a product to see what it covers, what it
            excludes, how much cover you need and the tax rules, then talk to an advisor for a free shortlist.
          </p>

          <ul className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {INSURANCE_PRODUCTS.map((p) => {
              const Icon = ICONS[p.icon];
              return (
                <li key={p.slug}>
                  <Link
                    href={`/insurance/${p.slug}`}
                    className="group flex h-full flex-col rounded-3xl border border-primary/10 bg-white p-7 transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-sage group-hover:bg-cta"><Icon size={22} /></span>
                    <span className="mt-5 text-xs font-bold uppercase tracking-[.18em] text-text-muted">{p.eyebrow}</span>
                    <h2 className="mt-1 text-xl font-semibold">{p.name}</h2>
                    <p className="mt-3 flex-1 leading-relaxed text-text-muted">{p.definition}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold">
                      Read the guide <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}
