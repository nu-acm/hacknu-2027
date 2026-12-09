import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy Policy | HackNU/27" }] }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p className="text-muted-foreground">Last updated: December 2026</p>

      <h2>1. Who we are</h2>
      <p>
        HackNU/27 is the 10th Annual 24-hour student hackathon organized by the NU ACM Student
        Chapter at Nazarbayev University, Astana, Kazakhstan. This privacy policy applies to the
        HackNU/27 registration website and app at hacknu.nuacm.kz.
      </p>

      <h2>2. Data we collect</h2>
      <p>
        When you sign in to and register for HackNU/27, we collect and process the following
        personal data:
      </p>
      <ul>
        <li>
          Account data: email address, name, and profile picture (from Google Sign-In, GitHub
          Sign-In, or email one-time code verification)
        </li>
        <li>
          Sign-in data: session records, including the IP address and browser user agent of each
          signed-in session
        </li>
        <li>
          Registration data: full name, IIN (individual identification number), phone number, city,
          place of study, education level, parent/guardian phone (if applicable)
        </li>
        <li>
          CV/resume: if you upload a CV during registration, it is stored securely on our systems
        </li>
        <li>Team data: team name and membership information</li>
      </ul>

      <h2>3. How we use your data</h2>
      <p>We use your personal data to:</p>
      <ul>
        <li>Verify your identity and manage your registration</li>
        <li>Organize teams and communicate hackathon logistics</li>
        <li>
          Share participant information with event organizers and partners as needed for the event
        </li>
        <li>Comply with legal obligations and ensure event safety</li>
      </ul>

      <h2>4. Legal basis and consent</h2>
      <p>
        We process your data based on your consent when you register and submit your information.
        You may withdraw consent at any time by contacting us; however, withdrawal may affect your
        ability to participate in the hackathon.
      </p>

      <h2>5. Data storage and security</h2>
      <p>
        Your data is stored on secure servers (Cloudflare D1) and transmitted over HTTPS. CV uploads
        are stored in Cloudflare R2 under our organization's control. Sign-in codes are sent by
        email through our organization's Google account. We do not sell your data to third parties.
      </p>

      <h2>6. Data retention</h2>
      <p>
        We retain your data for the duration of the hackathon and a reasonable period afterward for
        administrative purposes. You may request deletion of your data by contacting us.
      </p>

      <h2>7. Your rights</h2>
      <p>
        Under Kazakhstan's Personal Data Law, you have the right to access, correct, block, or
        delete your personal data. To exercise these rights, contact us at the email below.
      </p>

      <h2>8. Contact</h2>
      <p>
        For questions about this privacy policy or your personal data, contact the NU ACM Student
        Chapter at{" "}
        <a href="mailto:acmsc@nu.edu.kz" className="underline underline-offset-4">
          acmsc@nu.edu.kz
        </a>
        .
      </p>
    </LegalPage>
  );
}
