import type { Metadata } from "next";
import { CookieSettingsButton } from "./cookie-settings";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "Privacy policy for manavdev.site: no accounts, nothing collected by default, analytics cookies only if you accept them.",
};

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-10 text-base font-semibold tracking-tight">{children}</h2>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
      {children}
    </p>
  );
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-16">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">
        manavdev.site / privacy
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">
        Privacy policy
      </h1>
      <P>
        The short version: this site is a portfolio. It has no accounts,
        collects nothing by default, and analytics cookies run only if you
        accept them.
      </P>
      <P>Last updated: 30 November 2026</P>

      <H2>Who we are</H2>
      <P>
        manavdev.site is the personal portfolio of Manav, a builder based in
        Pune, India. For anything in this policy, contact{" "}
        <a className="underline underline-offset-4" href="mailto:sia@manavdev.site">
          sia@manavdev.site
        </a>
        .
      </P>

      <H2>What stays on your device</H2>
      <P>
        The site stores only one thing in your browser&apos;s local storage:
        your cookie choice (whether you accepted or rejected analytics
        cookies), so the banner does not keep asking. There is no account, no
        server-side database, and nothing else is stored. Clearing this
        site&apos;s data in your browser settings removes it.
      </P>

      <H2>Cookies and similar storage</H2>
      <P>This site uses two categories:</P>
      <P>
        Strictly necessary - the cookie-choice record above. It is never sent
        to us.
      </P>
      <P>
        Analytics - optional. Analytics measures visit statistics: which pages
        are viewed, how long visits last, the approximate region (country or
        city level, worked out by the analytics provider), and the device and
        browser type. Visits are told apart by a random ID, so the data is
        pseudonymous rather than anonymous. Analytics runs only after you press
        Accept on the cookie banner, and advertising storage and ad
        personalization stay switched off.
      </P>
      <P>
        Your choice is remembered on this device. To change it, use{" "}
        <CookieSettingsButton /> to reset the banner, or clear this site&apos;s
        data in your browser.
      </P>

      <H2>Third parties that process data for this site</H2>
      <P>
        Hosting and content delivery - serves the site&apos;s files and sees
        the technical data any web server sees (IP address, browser type, time
        of request), used to deliver pages and prevent abuse.
      </P>
      <P>
        Analytics provider - processes the pseudonymous visit statistics
        described above, only when you have accepted analytics.
      </P>
      <P>
        Each provider processes only what its service needs, under its own
        privacy terms. Data may be processed on servers outside India; what
        safeguards apply, and how long each provider keeps data, is set out in
        each provider&apos;s own privacy terms and settings.
      </P>

      <H2>What this site does not do</H2>
      <P>
        No accounts, sign-ups or passwords. No advertising, ad trackers,
        profiling or selling of data. No collection of names, emails, phone
        numbers or precise locations. No contact forms that send data anywhere
        - the contact links open your own mail or social apps.
      </P>

      <H2>Your rights</H2>
      <P>
        Everything this site stores lives on your device, so you can exercise
        most rights directly through your browser settings. India&apos;s
        Digital Personal Data Protection Act, 2023 sets out rights to access,
        correct and erase personal data and to grievance redressal. Under the
        Government of India&apos;s notification of 13 November 2025, those
        provisions start 18 months after that date, so they are not yet in
        force. This page does not decide whether or how the Act applies to this
        site. To ask about your data, such as the analytics data described
        above, email{" "}
        <a className="underline underline-offset-4" href="mailto:sia@manavdev.site">
          sia@manavdev.site
        </a>
        .
      </P>

      <H2>Children</H2>
      <P>
        This portfolio is aimed at a general professional audience and does not
        knowingly collect personal data from children. Since there are no
        accounts and analytics is opt-in, no age-specific data is gathered.
      </P>

      <H2>Changes to this policy</H2>
      <P>
        If this policy changes, the &quot;last updated&quot; date at the top
        changes with it. Material changes are also flagged on the homepage for
        a reasonable time.
      </P>

      <H2>Contact and grievances</H2>
      <P>
        Questions, requests or complaints:{" "}
        <a className="underline underline-offset-4" href="mailto:sia@manavdev.site">
          sia@manavdev.site
        </a>
        . The Data Protection Board of India is set up under the Act, but its
        complaint provisions are not yet in force.
      </P>

      <p className="mt-12 text-sm">
        <a className="underline underline-offset-4" href="/">
          back to the portfolio
        </a>
      </p>
    </main>
  );
}
