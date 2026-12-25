import { Laptop } from "@/components/home/laptop";
import { PageLink } from "@/components/page-link";
import { projects } from "@/data/projects";

const featured = projects.filter((p) => p.feature);

const two = (n: number) => String(n).padStart(2, "0");

export function SelectedWork() {
  return (
    <section className="dig" id="work" data-ground="dark" data-el="dig">
      <canvas className="curt" data-el="curtain-dig" aria-hidden="true" />
      <div className="stage">
        <div className="glow" />
        <div className="dkg" />
        <h2 className="st">Worth opening the laptop for</h2>
        <Laptop projects={featured} />
        <div className="picks">
          {featured.map(({ name }, i) => (
            <button key={name} type="button" className={i === 0 ? "pick on" : "pick"} aria-pressed={i === 0}>
              <i className="px" aria-hidden="true">
                {two(i + 1)}
              </i>
              <span>{name}</span>
            </button>
          ))}
          <PageLink className="tl all" href="/work">
            See all projects
          </PageLink>
        </div>
        <div className="facts">
          {featured.map(({ name, feature }, i) =>
            feature ? (
              <article key={name} className={i === 0 ? "on" : undefined}>
                {/* Tablets and phones have no list of names beside the laptop. */}
                <p className="count px">
                  {two(i + 1)}
                  <b>{name}</b>
                </p>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
                <a className="tl" href={feature.link.href}>
                  {feature.link.label}
                </a>
              </article>
            ) : null,
          )}
        </div>
      </div>
    </section>
  );
}
