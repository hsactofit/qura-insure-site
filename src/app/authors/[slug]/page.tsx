import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { IRDAI_REGISTRATION } from "@/data/content";
import { KEY_OFFICERS, authorPath, getOfficer } from "@/data/team";
import {
  OG_DEFAULTS, ORGANIZATION_ID, PAGE_LAST_MODIFIED, WEBSITE_ID, absoluteUrl, breadcrumbJsonLd, officerPersonNode, serializeJsonLd,
} from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return KEY_OFFICERS.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: PageProps<"/authors/[slug]">): Promise<Metadata> {
  const officer = getOfficer((await params).slug);
  if (!officer) return {};
  const title = `${officer.name}, ${officer.jobTitle} | Qura Insure`;
  const description = `${officer.name} is the ${officer.credential} at Qura Insure (IRDAI Reg. No. ${IRDAI_REGISTRATION.registrationNumber}). ${officer.detail}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: authorPath(officer.slug) },
    openGraph: { ...OG_DEFAULTS, type: "profile", url: authorPath(officer.slug), title, description },
  };
}

export default async function AuthorPage({ params }: PageProps<"/authors/[slug]">) {
  const officer = getOfficer((await params).slug);
  if (!officer) notFound();
  const url = absoluteUrl(authorPath(officer.slug));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": url,
        url,
        name: `${officer.name}, ${officer.jobTitle}`,
        isPartOf: { "@id": WEBSITE_ID },
        publisher: { "@id": ORGANIZATION_ID },
        dateModified: PAGE_LAST_MODIFIED["/authors"],
        mainEntity: { "@id": `${url}#person` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      { ...officerPersonNode(officer), description: officer.detail },
      breadcrumbJsonLd(
        [
          { name: "Home", path: "/" },
          { name: officer.name, path: authorPath(officer.slug) },
        ],
        `${url}#breadcrumb`,
      ),
    ],
  };

  return (
    <div className="bg-bg-main text-primary">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <section className="pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="mx-auto max-w-3xl px-6">
          <span className="text-sm font-bold uppercase tracking-[.2em] text-secondary">Qura Insure team</span>
          <h1 className="mt-5 text-[clamp(2.2rem,6vw,4rem)] font-semibold leading-[1.04] tracking-[-.045em]">{officer.name}</h1>
          <p className="mt-3 text-lg font-semibold">{officer.designation}</p>

          <div className="mt-8 flex items-start gap-4 rounded-3xl border border-primary/10 bg-white p-6">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cta"><ShieldCheck size={20} /></span>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="font-semibold">Credential</dt><dd className="text-text-muted">{officer.credential}</dd></div>
              <div><dt className="font-semibold">Qualification</dt><dd className="text-text-muted">{officer.qualification}</dd></div>
              <div><dt className="font-semibold">Experience</dt><dd className="text-text-muted">{officer.experience}</dd></div>
              <div>
                <dt className="font-semibold">Organisation</dt>
                <dd className="text-text-muted">Qura Insure, IRDAI Reg. No. {IRDAI_REGISTRATION.registrationNumber}</dd>
              </div>
            </dl>
          </div>

          <h2 className="mt-12 text-2xl font-semibold tracking-[-.03em]">About {officer.name.split(" ")[0]}</h2>
          <p className="mt-4 text-lg leading-relaxed text-text-muted">
            {officer.name} is the {officer.credential} at Qura Insure, an IRDAI-registered insurance advisory in India. {officer.detail}
          </p>
          <p className="mt-4 text-lg leading-relaxed text-text-muted">
            {officer.name} reviews Qura Insure&apos;s insurance guides and product pages for accuracy against current IRDAI
            regulations and insurer policy wordings.
          </p>

          {officer.sameAs.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
              {officer.sameAs.map((href) => (
                <li key={href}><a href={href} target="_blank" rel="noopener noreferrer me" className="underline-offset-2 hover:underline">{new URL(href).hostname.replace(/^www\./, "")}</a></li>
              ))}
            </ul>
          )}

          <div className="mt-12 flex flex-wrap gap-4">
            <Link href="/blog" className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-white transition hover:bg-dark">
              Read our guides <ArrowRight size={18} className="transition group-hover:translate-x-1" />
            </Link>
            <Link href="/#team" className="inline-flex items-center rounded-full border border-primary/15 px-6 py-3 font-semibold transition hover:bg-white">
              Meet the team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
