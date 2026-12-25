import { Fragment } from "react";
import type { Job } from "@/data/jobs";

export function JobCard({ job, look }: { job: Job; look: number }) {
  return (
    <article className={`job a${look}`} data-ground="light">
      <div className="grain" />
      <div className="l">
        <h2 className="st">{job.company}</h2>
        <p className="when">
          {job.when.map((line, i) => (
            <Fragment key={line}>
              {i > 0 ? <br /> : null}
              {line}
            </Fragment>
          ))}
        </p>
        <p className="sum">{job.summary}</p>
        <ul className="tags">
          {job.stack.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <ul>
        {job.results.map((result) => (
          <li key={result.text} className="m">
            <span className="px">{result.figure}</span>
            <p>{result.text}</p>
          </li>
        ))}
      </ul>
    </article>
  );
}
