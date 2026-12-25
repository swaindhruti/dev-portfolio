import type { Metadata } from "next";
import { FolioFoot } from "@/components/layout/folio-foot";
import { PageTop } from "@/components/layout/page-top";
import { PageLink } from "@/components/page-link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <PageTop title={["Nothing", "buried here"]} lead="This page has moved, or it never existed.">
        <PageLink className="btn" href="/" style={{ marginTop: 34 }}>
          Back to the start
        </PageLink>
      </PageTop>
      <FolioFoot />
    </>
  );
}
