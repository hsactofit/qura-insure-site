import type { Metadata } from "next";
import QuraLanding from "@/components/QuraLanding/QuraLanding";
import { HOME_DESCRIPTION, HOME_TITLE, OG_DEFAULTS } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { ...OG_DEFAULTS, type: "website", url: "/", title: HOME_TITLE, description: HOME_DESCRIPTION },
};

export default function Home() {
  return <QuraLanding />;
}
