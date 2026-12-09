// Supply the approved appointment destination before enabling direct booking.
export const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL?.trim() || null;

export const NAV_LINKS = [
  { name: "Blog", href: "/blog" },
];

// Each slug is a page under /insurance/[slug] (content in src/data/insurance.ts).
export const INSURANCE_MENU = [
  {
    slug: "term-life",
    title: "Term Life Insurance",
    description: "Secure your family's financial future",
    icon: "ShieldCheck",
  },
  {
    slug: "health",
    title: "Health Insurance",
    description: "Medical cover for you and your family",
    icon: "HeartPulse",
  },
  {
    slug: "corporate",
    title: "Corporate Plans",
    description: "Group health and life cover for your team",
    icon: "Building2",
  },
  {
    slug: "motor",
    title: "Motor Insurance",
    description: "Car and two-wheeler protection",
    icon: "Car",
  },
  {
    slug: "home",
    title: "Home Insurance",
    description: "Protect your home and belongings",
    icon: "House",
  },
  {
    slug: "travel",
    title: "Travel Insurance",
    description: "Medical and trip cover, in India and abroad",
    icon: "Plane",
  },
  {
    slug: "business",
    title: "Business Insurance",
    description: "Property, liability and income cover for your business",
    icon: "Briefcase",
  },
  {
    slug: "cyber",
    title: "Cyber Insurance",
    description: "Cover against online fraud and data breaches",
    icon: "LockKeyhole",
  },
  {
    slug: "personal-accident",
    title: "Personal Accident Insurance",
    description: "Payouts for accidental death and disability",
    icon: "Ambulance",
  },
] as const;

export const TOOLS_MENU = [
  { name: "Coverage Check", href: "/tools/coverage-check" },
  { name: "Claim Assistance", href: "/#contact" },
  { name: "Insurance Guides", href: "/blog" },
];

export const SERVICES = [
  {
    title: "Term Life Insurance",
    description: "Secure your family's financial future with comprehensive term life coverage tailored to your needs.",
    icon: "Shield",
    href: "#",
  },
  {
    title: "Health Insurance",
    description: "Access the best healthcare facilities without worrying about exorbitant medical bills.",
    icon: "HeartPulse",
    href: "#",
  },
  {
    title: "Corporate Plans",
    description: "Protect your employees with premium health and life coverage packages.",
    icon: "Building",
    href: "#",
  },
];

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Discover & Analyze",
    description: "We start by understanding your unique needs, financial goals, and current coverage.",
  },
  {
    step: "02",
    title: "Expert Recommendations",
    description: "Our advisors research suitable policies, explaining their benefits, exclusions, and trade-offs clearly.",
  },
  {
    step: "03",
    title: "Seamless Onboarding",
    description: "We handle all the paperwork and ensure a smooth, hassle-free policy issuance process.",
  },
  {
    step: "04",
    title: "Ongoing Support",
    description: "From claim settlements to policy renewals, we are always by your side.",
  },
];

export const BENEFITS = [
  {
    title: "Spam-Free Promise",
    description: "We never spam you with unwanted calls or emails. Your privacy is our priority.",
    icon: "PhoneOff",
  },
  {
    title: "Unbiased Advice",
    description: "We don't push products for higher commissions. We recommend what's best for you.",
    icon: "Scale",
  },
  {
    title: "Claim Assistance",
    description: "Our claims team helps you prepare documents, understand the process, and follow up with your insurer. Claims are assessed by the insurer under your policy terms.",
    icon: "LifeBuoy",
  },
  {
    title: "Transparent Pricing",
    description: "No hidden fees. You get the exact same price as buying directly from the insurer.",
    icon: "BadgeCheck",
  },
];

// Each answer is a self-contained, direct answer of 40-80 words (quotable on its own).
export const FAQS = [
  {
    question: "Do you charge any advisory fees?",
    answer: "No. Qura Insure's advice is completely free for you. As an IRDAI-registered intermediary, we earn a standard commission from the insurance company when you buy a policy through us, and that commission does not affect your premium. You never pay us a separate fee for the needs assessment, the comparison of plans, or the claims support you receive after buying.",
  },
  {
    question: "Why shouldn't I just buy directly from the insurer?",
    answer: "Buying through Qura Insure costs exactly the same as buying directly from the insurer. The difference is the help you get: unbiased advice, a side-by-side comparison of suitable plans across insurers, plain-English explanations of exclusions and waiting periods, a check of your disclosures before you apply, and ongoing guidance at renewal and claim time from an advisor who knows your policy.",
  },
  {
    question: "How long does the policy issuance take?",
    answer: "Issuance time depends on the insurer, the type of policy, underwriting, and any documents or medical checks required. Simpler policies can be issued quickly once payment is made, while term life and new health policies usually take longer because insurers may ask for income proof or medical tests. Your advisor explains each step up front and helps you track progress until the policy is issued.",
  },
  {
    question: "Will you help me if my claim gets rejected?",
    answer: "Absolutely. If a claim is rejected or only partly paid, our dedicated claims assistance team reviews the insurer's reasons against your policy wording, helps you prepare the documents and a written representation, and advocates on your behalf with the insurer. If an unjustified rejection is still not resolved, we guide you on escalating to the Insurance Ombudsman or IRDAI's Bima Bharosa grievance portal.",
  },
];

// IRDAI requires a corporate agent to display its registration number, category,
// validity and the insurers it has tie-ups with. Fill these from the IRDAI
// certificate of registration; the compliance block and footer line stay hidden
// until every field is filled, so nothing incorrect is ever shown.
export type CorporateAgentCategory = "Life" | "General" | "Health" | "Composite";

export const IRDAI_REGISTRATION: {
  registrationNumber: string;
  category: CorporateAgentCategory | "";
  validFrom: string;
  validTill: string;
  insurerPartners: { name: string; line: "Life" | "General" | "Health" }[];
} = {
  registrationNumber: "CA1139",
  category: "",
  validFrom: "",
  validTill: "",
  insurerPartners: [],
};

export const isRegistrationComplete = () =>
  Boolean(
    IRDAI_REGISTRATION.registrationNumber &&
      IRDAI_REGISTRATION.category &&
      IRDAI_REGISTRATION.validFrom &&
      IRDAI_REGISTRATION.validTill &&
      IRDAI_REGISTRATION.insurerPartners.length > 0,
  );

// Business and grievance contact details shown on /privacy and /terms.
// Fill these from the company's registration records. Empty fields are left
// out, and the legal pages point people to the enquiry form instead.
export const LEGAL_ENTITY = {
  brandName: "Qura Insure",
  legalName: "", // e.g. "Qura Insure Private Limited"
  cin: "",
  registeredAddress: "",
  website: "https://qurainsure.com",
  supportEmail: "",
  supportPhone: "",
  grievanceOfficer: { name: "", email: "", phone: "" },
  jurisdictionCity: "", // courts with exclusive jurisdiction, e.g. "Mumbai"
  lastUpdated: "24 November 2026",
};
