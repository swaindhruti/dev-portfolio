import type { Metadata } from "next";
import { FilterButton, FilterScope } from "@/components/filter";
import { PageTop } from "@/components/layout/page-top";
import { ProjectRow } from "@/components/work/project-row";
import { WorkMotion } from "@/components/work/work-motion";
import { projectFilters, projects } from "@/data/projects";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Work",
  description: "Everything I have built and kept: client work, hackathon builds, personal projects and club sites.",
  path: "/work",
});

export default function WorkPage() {
  return (
    <WorkMotion>
      <FilterScope>
        <PageTop title={["Everything I have", "built and kept"]}>
          <div className="frow" role="group" aria-label="Filter projects">
            {projectFilters.map((filter) => (
              <FilterButton key={filter.id} id={filter.id} className="fbtn" onClass="open">
                <span className="bk" />
                <span className="pp" />
                <span className="pp" />
                <span className="fr">{filter.label}</span>
              </FilterButton>
            ))}
          </div>
        </PageTop>
        <main className="wrap" data-ground="dark" style={{ paddingTop: 56, paddingBottom: 170 }}>
          {projects.map((project) => (
            <ProjectRow key={project.name} project={project} />
          ))}
        </main>
      </FilterScope>
    </WorkMotion>
  );
}
