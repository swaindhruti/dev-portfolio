import { FootMotion } from "@/components/layout/foot-motion";
import { LocalClock } from "@/components/layout/local-clock";
import { PageLink } from "@/components/page-link";
import { agency, pages, socials } from "@/data/links";

export function FolioFoot() {
  return (
    <FootMotion>
      <canvas className="field" data-el="field" aria-hidden="true" />
      <div className="dkg" />
      <div className="wrap finfo">
        <div className="fmain">
          <p>Got an idea, a role, or a very weird bug?</p>
          <PageLink className="big" href="/contact">
            Say hello
          </PageLink>
        </div>
        <nav aria-label="Footer">
          <ul>
            {pages.map((page) => (
              <li key={page.href}>
                <PageLink href={page.href}>{page.label}</PageLink>
              </li>
            ))}
          </ul>
          <ul>
            {[...socials, agency].map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="wrap fend">
        <span>Dhrutinandan Swain, Bhubaneswar</span>
        <LocalClock />
      </div>
      <div className="shore" data-ground="light" />
    </FootMotion>
  );
}
