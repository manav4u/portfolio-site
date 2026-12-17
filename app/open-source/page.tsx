import { Footer } from "@/components/landing/footer";
import { ContributionField } from "@/components/open-source/contribution-field";
import { FeedList } from "@/components/open-source/feed";
import { siteConfig } from "@/config/site";
import type { Metadata } from "next";

const PAGE_URL = `${siteConfig.meta.url}/open-source`;
const DESCRIPTION =
  "Every pull request Manav Karhale has had merged into an open-source project he doesn't own, newest first.";

export const metadata: Metadata = {
  title: "Open source",
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
};

export default function OpenSourcePage() {
  return (
    <>
      <main className="mx-auto w-full max-w-[var(--frame-max-w)] px-6 pb-16 pt-24">
        <ContributionField />
        <FeedList />
      </main>
      <Footer />
    </>
  );
}
