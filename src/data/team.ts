// IRDAI-certified officers and leadership shown on the homepage. Shared by the
// "About" section, the /authors/[slug] bio pages, blog bylines and JSON-LD.

export type Officer = {
  slug: string;
  name: string;
  /** Designation as shown on the homepage, e.g. "Principal Officer (PO)". */
  designation: string;
  /** schema.org jobTitle */
  jobTitle: string;
  qualification: string;
  experience: string;
  detail: string;
  /** IRDAI certification held for this role (schema.org hasCredential). */
  credential: string;
  /** Public profile URLs (LinkedIn etc.). Leave empty until a verified URL is supplied. */
  sameAs: string[];
};

export const PROMOTER = {
  name: "Devendra Ghodnadikar",
  role: "Promoter & Director",
  qualification: "MBA",
  experience: "35+ Years in Financial Markets",
  bio: "Mr. Ghodnadikar holds an MBA and brings over 35 years of deep-rooted experience in financial markets, stock broking, and insurance. As a founding member since incorporation, he stands as the cornerstone of Qura Insure's foundation, embodying the profound expertise that forms the bedrock of our client-focused approach. His commitment to excellence ensures clients receive bespoke, dependable financial services.",
  strengths: ["Financial Markets", "35+ Yrs Leadership", "Founding Director"],
};

export const KEY_OFFICERS: Officer[] = [
  {
    slug: "harsh-shah",
    name: "Harsh Shah",
    designation: "Principal Officer (PO)",
    jobTitle: "Principal Officer",
    qualification: "B.Com, pursuing MBA",
    experience: "2 Years Experience",
    detail: "Experienced in client servicing, backoffice operations, and vendor management. Leads IRDAI compliance and customer operations.",
    credential: "IRDAI-certified Principal Officer",
    sameAs: [],
  },
  {
    slug: "harshad-nagtilak",
    name: "Harshad Nagtilak",
    designation: "Specified Person (SP)",
    jobTitle: "Specified Person",
    qualification: "B.Com",
    experience: "9+ Years Experience",
    detail: "9+ years total experience in premier banking institutions (HDFC Bank, IDFC First Bank & Kotak Bank) as Relationship Manager & Wealth Manager.",
    credential: "IRDAI-certified Specified Person",
    sameAs: [],
  },
  {
    slug: "siyaa-deshmukh",
    name: "Siyaa Deshmukh",
    designation: "Specified Person (SP)",
    jobTitle: "Specified Person",
    qualification: "B.Com",
    experience: "2 Years Experience",
    detail: "Specializes in backend client handling, policy servicing, and seamless customer support.",
    credential: "IRDAI-certified Specified Person",
    sameAs: [],
  },
];

export const getOfficer = (slug: string) => KEY_OFFICERS.find((o) => o.slug === slug);

/** Match a CMS author name (case/spacing-insensitive) to a known officer. */
export const findOfficerByName = (name: string | null | undefined) => {
  const key = name?.trim().toLowerCase().replace(/\s+/g, " ");
  return key ? KEY_OFFICERS.find((o) => o.name.toLowerCase() === key) : undefined;
};

export const authorPath = (slug: string) => `/authors/${slug}`;

/**
 * Editorial review of the product pages and blog guides. The named officer
 * must confirm they reviewed the content on this date; update both fields on
 * every re-review.
 */
export const CONTENT_REVIEW = {
  reviewerSlug: "harsh-shah",
  /** ISO date (YYYY-MM-DD) the /insurance/* pages were last reviewed. */
  insurancePagesReviewed: "2026-12-09",
};

export const defaultReviewer = () => getOfficer(CONTENT_REVIEW.reviewerSlug)!;
