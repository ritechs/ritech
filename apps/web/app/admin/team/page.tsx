import type { Metadata } from "next";
import { Suspense } from "react";
import { TeamView } from "@/components/admin/views/team";

// Access is checked in the browser by AdminShell (see app/admin/layout.tsx).
export const instant = false;

export const metadata: Metadata = { title: "Team" };

export default function Page() {
  return (
    <Suspense>
      <TeamView />
    </Suspense>
  );
}
