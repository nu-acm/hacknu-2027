import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms of Service | HackNU/27" }] }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage title="Terms of Service">
      <p className="text-muted-foreground">Last updated: December 2026</p>

      <h2>1. Acceptance of terms</h2>
      <p>
        By registering for HackNU/27 and using this platform (hacknu.nuacm.kz), you agree to these
        Terms of Service. If you do not agree, please do not use the registration system.
      </p>

      <h2>2. Eligibility</h2>
      <p>
        HackNU/27 is a student hackathon. You must be a registered student or otherwise meet the
        eligibility criteria specified in the hackathon rules to participate. Participation is
        subject to verification by the organizers.
      </p>

      <h2>3. Registration and accuracy</h2>
      <p>
        You agree to provide accurate, complete, and up-to-date information during registration.
        False or misleading information may result in disqualification or removal from the event.
      </p>

      <h2>4. Code of conduct</h2>
      <p>
        All participants must adhere to the hackathon's Code of Conduct and any rules set by the
        organizers. Harassment, cheating, or disruptive behavior will not be tolerated and may
        result in immediate removal from the event.
      </p>

      <h2>5. Intellectual property</h2>
      <p>
        Projects created during HackNU/27 remain the property of the participants. By participating,
        you grant the organizers a non-exclusive license to showcase, promote, and document your
        project for hackathon-related purposes.
      </p>

      <h2>6. Limitation of liability</h2>
      <p>
        The NU ACM Student Chapter and HackNU/27 organizers are not liable for any loss, damage, or
        inconvenience arising from your use of this platform or participation in the event. The
        platform is provided "as is" without warranties of any kind.
      </p>

      <h2>7. Changes</h2>
      <p>
        We may update these terms from time to time. Continued use of the platform after changes
        constitutes acceptance of the updated terms.
      </p>

      <h2>8. Contact</h2>
      <p>
        For questions about these terms, contact the NU ACM Student Chapter at{" "}
        <a href="mailto:acmsc@nu.edu.kz" className="underline underline-offset-4">
          acmsc@nu.edu.kz
        </a>
        .
      </p>
    </LegalPage>
  );
}
