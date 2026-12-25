import { agency } from "@/data/links";

export function AboutCards() {
  return (
    <section className="about" data-ground="light">
      <div className="wrap cards" data-el="cards">
        <article className="cd ink" data-ground="dark" style={{ gridColumn: "span 5" }}>
          <canvas className="fill" data-el="years" aria-hidden="true" />
          <div className="dkg" />
          <h3>Years of building at three startups</h3>
          <p className="n px" style={{ color: "var(--a)" }}>
            2
          </p>
        </article>
        <article className="cd gr" style={{ gridColumn: "span 7" }}>
          <canvas className="fill" data-el="orbs" aria-hidden="true" />
          <div className="grain" />
          <h3 style={{ maxWidth: 190 }}>Hackathons won, out of 12 entered</h3>
          <p className="n px">4</p>
        </article>
        <article className="cd gr gx" style={{ gridColumn: "span 7" }}>
          <canvas className="fill" data-el="seats" aria-hidden="true" />
          <div className="grain" />
          <h3>People led across hackathons</h3>
          <p className="n px">500+</p>
        </article>
        <article className="cd gr" style={{ gridColumn: "span 5" }}>
          <div className="grain" />
          <h3>I run D2A Studios, a software and design agency</h3>
          <a className="tl site" href={agency.href}>
            {agency.href.replace("https://", "")}
          </a>
          <button type="button" className="folder" data-el="folder" aria-label="What the agency does: software solutions, websites and apps, UI/UX design">
            <span className="bk" />
            <span className="pp">Software solutions</span>
            <span className="pp">Websites and apps</span>
            <span className="pp">UI/UX design</span>
            <span className="fr" />
          </button>
        </article>
      </div>
    </section>
  );
}
