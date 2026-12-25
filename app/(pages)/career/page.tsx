import type { Metadata } from "next";
import { CareerMotion } from "@/components/career/career-motion";
import { JobCard } from "@/components/career/job-card";
import { PageTop } from "@/components/layout/page-top";
import { campus, jobs, tools } from "@/data/jobs";
import { pageMeta } from "@/lib/seo";

const lead = "Each one taught me to make something faster, or harder to break.";

export const metadata: Metadata = pageMeta({
  title: "Career",
  description: `Backend and AI engineering at three startups in two years: ${jobs.map((job) => job.company).join(", ")}. ${lead}`,
  path: "/career",
});

export default function CareerPage() {
  return (
    <CareerMotion>
      <PageTop title={["Two years,", "three startups"]} lead={lead} />
      <main data-ground="dark">
        <section className="wrap" style={{ paddingTop: 90, paddingBottom: 60 }}>
          {jobs.map((job, i) => (
            <JobCard key={job.company} job={job} look={i + 1} />
          ))}
        </section>
        <section style={{ padding: "90px 0 130px", overflow: "hidden" }}>
          <h2 className="sr">Tools I use</h2>
          {tools.map((band, i) => (
            <div key={i} className={i === 0 ? "band o" : "band"}>
              <ToolList items={band} />
              {/* The second copy lets the band loop without a gap. */}
              <ToolList items={band} copy />
            </div>
          ))}
        </section>
        <section className="wrap" style={{ paddingBottom: 170 }}>
          <h2 className="st rv" style={{ fontSize: "clamp(44px, 6vw, 88px)", marginBottom: 50, color: "var(--wash)" }}>
            On campus
          </h2>
          {campus.map((item) => (
            <div key={item.title} className="lined rv">
              <span>{item.when}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </section>
      </main>
    </CareerMotion>
  );
}

function ToolList({ items, copy }: { items: string[]; copy?: boolean }) {
  return (
    <ul aria-hidden={copy}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
