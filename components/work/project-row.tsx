import { Plus } from "@/components/icons";
import type { Project } from "@/data/projects";

export function ProjectRow({ project }: { project: Project }) {
  return (
    <details className="proj" data-tags={project.kind}>
      <summary>
        <h2>{project.name}</h2>
        <p>{project.summary}</p>
        <span className="arr">
          <Plus />
        </span>
      </summary>
      <div className="fold">
        <div className="pbody">
          <p className="big">{project.desc}</p>
          <ul className="tags">
            {project.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="links">
            {project.links.map((link) => (
              <a key={link.href} className="tl" href={link.href}>
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </details>
  );
}
