import { Arrow } from "@/components/icons";
import { PageLink } from "@/components/page-link";
import { EMAIL } from "@/data/links";

export function Hello() {
  return (
    <section className="hello over" id="contact" data-ground="light" data-el="hello">
      <canvas className="curt" data-el="curtain-hello" aria-hidden="true" />
      <div className="clip gr">
        <div className="dawn" />
        <canvas className="fig" data-el="hello-canvas" aria-hidden="true" />
        <div className="grain" />
      </div>
      <div className="wrap in">
        <h2 className="st rv">Got something worth building?</h2>
        <p className="rv">
          I am open for freelance software and UI/UX work. Tell me the problem and I will tell you how I would start.
        </p>
        <div className="rv" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <PageLink className="btn dark" href="/contact">
            <b>Say hello</b>
            <i>
              <Arrow />
            </i>
          </PageLink>
          <a className="btn line" href={`mailto:${EMAIL}`}>
            <b>Email me</b>
            <i>
              <Arrow />
            </i>
          </a>
        </div>
      </div>
    </section>
  );
}
