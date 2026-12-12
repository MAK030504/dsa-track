import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — DSA Practice League",
  description: "Privacy policy for the Microsoft Club GIKI DSA Practice League platform.",
};

const EFFECTIVE = "December 12, 2026";
const SITE = "https://dsa.mlsaclubgiki.tech";

export default function PrivacyPage() {
  return (
    <article className="prose prose-neutral dark:prose-invert max-w-3xl space-y-6 text-sm leading-relaxed">
      <header className="space-y-2 not-prose">
        <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="text-muted-foreground">
          Microsoft Club GIKI — DSA Practice League ({SITE})
        </p>
        <p className="text-xs text-muted-foreground">Effective: {EFFECTIVE}</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">1. Who we are</h2>
        <p>
          This platform is operated by the Microsoft Club at GIK Institute of
          Engineering and Sciences (GIKI) as a student-led practice and leaderboard
          initiative. It is not an official GIKI administration system.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">2. What we collect</h2>
        <p>
          <strong>Participants (registration).</strong> When you register, we
          store the information you submit: name, display name, email,{" "}
          <strong>WhatsApp phone number</strong>, GitHub username, public
          repository URL, and experience level. We use this to identify you on the
          leaderboard, sync progress from your public GitHub repository, and add
          approved participants to the league WhatsApp group operated by the club.
        </p>
        <p>
          <strong>Progress data.</strong> We read your{" "}
          <strong>public</strong> NeetCode-synced GitHub repository (via the
          GitHub API) to detect which problems appear there, assign difficulty
          points, and show rankings. We do not ask for your GitHub password or
          personal access token for the initial league workflow.
        </p>
        <p>
          <strong>Organizers (admin sign-in).</strong> Club organizers who sign
          in at <code>/admin</code> with Google provide basic profile information
          from Google (such as email and name) only for authentication and
          access control. Organizer emails must be allowlisted by the club.
        </p>
        <p>
          <strong>Technical logs.</strong> Hosting providers may record standard
          request logs (IP address, browser type, timestamps) for security and
          reliability. Sync jobs may log repository URLs and error messages.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">3. How we use information</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Display leaderboard rankings and participant profiles.</li>
          <li>Approve or manage registrations (organizers).</li>
          <li>Run automated repository synchronization and scoring.</li>
          <li>Improve reliability and investigate sync errors.</li>
        </ul>
        <p>We do not sell personal data.</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">4. What is public</h2>
        <p>
          Leaderboard pages show participant names, GitHub usernames, scores, and
          links to registered public repositories. Your NeetCode-synced code
          remains on GitHub under your own repository visibility settings; we only
          read public repositories you register.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">5. Service providers</h2>
        <p>
          We use third-party services to run the platform, including hosting
          (Vercel), database (Neon Postgres), and Google OAuth (organizer sign-in).
          GitHub and NeetCode are used indirectly through your own accounts and
          public repositories.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">6. Retention and withdrawal</h2>
        <p>
          We retain registration and progress records for the duration of the
          league unless organizers remove or suspend an entry. You may request
          withdrawal by contacting the club organizers; future synchronization
          will stop for removed participants.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">7. Security</h2>
        <p>
          We use industry-standard practices (HTTPS, server-side secrets, access
          controls for organizer tools). No system is perfectly secure; report
          concerns to the club.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">8. Changes</h2>
        <p>
          We may update this policy. The effective date at the top will change
          when we do. Continued use after changes means you accept the updated
          policy.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">9. Contact</h2>
        <p>
          Questions about this policy or your data: contact Microsoft Club GIKI
          organizers through official club channels, or email the address listed
          on the league registration materials.
        </p>
        <p>
          Related: <Link href="/terms">Terms of Use</Link>
        </p>
      </section>
    </article>
  );
}