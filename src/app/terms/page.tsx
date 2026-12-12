import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Use — DSA Practice League",
  description: "Terms of use for the Microsoft Club GIKI DSA Practice League platform.",
};

const EFFECTIVE = "December 12, 2026";
const SITE = "https://dsa.mlsaclubgiki.tech";

export default function TermsPage() {
  return (
    <article className="prose prose-neutral dark:prose-invert max-w-3xl space-y-6 text-sm leading-relaxed">
      <header className="space-y-2 not-prose">
        <h1 className="text-3xl font-bold tracking-tight">Terms of Use</h1>
        <p className="text-muted-foreground">
          Microsoft Club GIKI — DSA Practice League ({SITE})
        </p>
        <p className="text-xs text-muted-foreground">Effective: {EFFECTIVE}</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">1. Agreement</h2>
        <p>
          By using this website and registering for the DSA Practice League, you
          agree to these Terms of Use and our{" "}
          <Link href="/privacy">Privacy Policy</Link>. If you do not agree, do not
          use the service.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">2. About the service</h2>
        <p>
          The platform tracks NeetCode practice progress from{" "}
          <strong>public</strong> GitHub repositories and publishes club
          leaderboards. It is run by Microsoft Club GIKI as a voluntary student
          activity. It is not affiliated with GIKI administration, NeetCode, or
          GitHub beyond normal use of their public services.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">3. Eligibility and registration</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Registration requires a valid <code>@giki.edu.pk</code> email address
            unless organizers announce otherwise.
          </li>
          <li>
            You must provide accurate information and a{" "}
            <strong>public</strong> repository URL used for NeetCode GitHub sync.
          </li>
          <li>
            Organizers may approve, reject, or suspend registrations at their
            discretion.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">4. Fair play</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Points reflect problems detected in your registered public repository
            according to league rules and scoring published on the site.
          </li>
          <li>
            Manually copying solutions, misrepresenting repositories, or other
            attempts to manipulate the leaderboard may result in suspension or
            removal after organizer review.
          </li>
          <li>
            The league relies on agreed NeetCode sync workflows; it does not
            independently verify NeetCode submissions beyond repository
            inspection.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">5. Your responsibilities</h2>
        <p>
          You are responsible for your GitHub and NeetCode accounts, keeping your
          registered repository public while participating, and any content you
          publish on GitHub. Do not use the site to harass others or attempt
          unauthorized access to organizer or system endpoints.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">6. Availability and changes</h2>
        <p>
          The service may change, pause, or end (for example between practice
          phases or exams) without notice. Scoring rules, schedules, and features
          may be updated; material changes will be reflected on the site or
          announced by the club.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">7. Disclaimer</h2>
        <p>
          The platform is provided &quot;as is&quot; without warranties. The club
          and contributors are not liable for indirect or consequential damages
          arising from use of the service, within limits permitted by applicable
          law.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">8. Contact</h2>
        <p>
          For questions about these terms, contact Microsoft Club GIKI organizers
          through official club channels.
        </p>
        <p>
          Related: <Link href="/privacy">Privacy Policy</Link>
        </p>
      </section>
    </article>
  );
}