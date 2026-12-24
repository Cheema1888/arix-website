import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: { absolute: "Team | ARbots" },
  description: "Dedicated engineers are building VBot and the home care platform around it.",
};

export default function ArbotsTeamPage() {
  return (
    <main className="ab-main ab-pilot">
      <Image src="/arbots/hero-sign.webp" alt="" fill preload sizes="100vw" style={{ objectPosition: "81% 14%" }} />
      <div className="ab-shell">
        <h1 className="ab-display">Built by dedicated engineers</h1>
        <p>Every part of VBot is designed in house, from the circuit boards to the family app. If you want to talk to the people building it, write to us.</p>
        <div className="ab-actions">
          <a className="ab-button" href="mailto:team@arix.pk?subject=ARbots">Email team@arix.pk</a>
          <Link className="ab-link" href="/arbots">See what we are building</Link>
        </div>
      </div>
    </main>
  );
}
