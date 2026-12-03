import Image from "next/image";
import PathField from "@/components/PathField";
import logo from "@/public/logo.png";

// Re-render daily so the copyright year never goes stale.
export const revalidate = 86400;

export default function Home() {
  return (
    <>
      <main className="hero">
        <PathField />

        <header className="header">
          <a className="brand" href="/" aria-label="Algorithmic Capital">
            <Image src={logo} alt="Algorithmic Capital" priority />
          </a>
        </header>

        <div className="hero-body">
          <h1 className="statement">
            <strong>Algorithmic Capital</strong> is a private investment firm
            that employs{" "}
            <strong>statistical and machine learning methods</strong> in the
            design and execution of its investment programs.
          </h1>
        </div>

        <dl className="facts">
          <div>
            <dt className="label">Firm</dt>
            <dd>Algorithmic Capital LLC</dd>
          </div>
          <div>
            <dt className="label">Locations</dt>
            <dd>
              Las Vegas, Nevada
              <br />
              Newport Beach, California
            </dd>
          </div>
          <div>
            <dt className="label">Methods</dt>
            <dd>Statistical and machine learning</dd>
          </div>
        </dl>
      </main>

      <footer className="footer">
        <p>
          &copy; {new Date().getFullYear()} Algorithmic Capital LLC. All rights
          reserved.
        </p>
        <p>
          The materials on this website are for informational purposes only and
          do not constitute an offer to sell or a solicitation of an offer to
          buy any security. Algorithmic Capital LLC is not registered as an
          investment adviser and relies on exemptions available under U.S. law.
          Nothing contained herein constitutes investment, legal, tax or other
          advice.
        </p>
        <p>
          PAST PERFORMANCE IS NOT NECESSARILY INDICATIVE OF FUTURE RESULTS.
        </p>
      </footer>
    </>
  );
}
