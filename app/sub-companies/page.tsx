import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sub-companies",
  description: "Why a bootstrapped physical AI robotics company creates focused ventures: exploring ARbots and Axolutions.",
};

export default function SubCompaniesPage() {
  return (
    <main>
      {/* Hero Section */}
      <section className="page-hero subcompanies-hero">
        <div className="subcompanies-orbit" aria-hidden="true" />
        <div className="shell">
          <h1>
            Why sub-companies?<br />
            Bootstrapping <span>physical AI.</span>
          </h1>
          <p>
            An agricultural drone and physical AI company creating companion robotics and digital engineering platforms might seem unexpected. Here is the honest reality behind how we operate.
          </p>
        </div>
      </section>

      {/* Heartfelt Statement Section */}
      <section className="statement section shell">
        <p className="section-index">01 / The Reality</p>
        <div className="statement-copy">
          <h2>
            Hardware takes capital.<br />
            <span>Our ventures help fund it.</span>
          </h2>
          <p>
            ARIX is a bootstrapped robotics company building physical AI for precision agriculture. Developing custom airborne hardware, autonomous flight control, and field tested computer vision requires serious resources. So we build focused companies around what our engineers already do well. Each one meets a real need today, and its revenue supports our core research. We also welcome investors and partners who want to build with us.
          </p>
        </div>
      </section>

      {/* Ventures Section */}
      <section className="section shell">
        <div className="section-heading">
          <div>
            <p className="section-index">02 / Ventures</p>
            <h2>Two focused ventures.<br />Fueling one mission.</h2>
          </div>
          <p>
            Commercial initiatives created to fund our frontier robotics research.
          </p>
        </div>

        <div className="venture-grid">
          {/* ARbots Card */}
          <article className="venture-card">
            <div>
              <div className="venture-card-tag">
                <span><i /> Venture 01</span>
                <strong>Home care for an aging world</strong>
              </div>
              <h3>ARbots</h3>
              <p className="venture-desc">
                The home care platform for an aging world. VBot, an AI companion, sits at the center, care devices connect around it, and one family app keeps relatives close from anywhere.
              </p>
            </div>
            <div>
              <Link className="button button-primary" href="/arbots">
                Explore ARbots <span>↗</span>
              </Link>
            </div>
          </article>

          {/* Axolutions Card */}
          <article className="venture-card">
            <div>
              <div className="venture-card-tag">
                <span><i /> Venture 02</span>
                <strong>Digital Engineering &amp; Solutions</strong>
              </div>
              <h3>Axolutions</h3>
              <p className="venture-desc">
                High performance digital platforms, legacy system renovation, and custom AI engineering solutions.
              </p>
            </div>
            <div>
              <Link className="button button-primary" href="/solutions">
                Explore Axolutions <span>↗</span>
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section shell">
        <div>
          <p className="eyebrow">Partner with ARIX</p>
          <h2>Build with us or explore our ventures.</h2>
        </div>
        <Link className="button button-primary" href="/contact">
          Contact the team <span>↗</span>
        </Link>
      </section>
    </main>
  );
}
