import { FolioFoot } from "@/components/layout/folio-foot";

/** Every page except Contact ends with the footer. */
export default function PagesLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {children}
      <FolioFoot />
    </>
  );
}
