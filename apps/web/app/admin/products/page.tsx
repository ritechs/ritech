import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductsView } from "@/components/admin/views/products";

// Access is checked in the browser by AdminShell (see app/admin/layout.tsx).
export const instant = false;

export const metadata: Metadata = { title: "Products" };

export default function Page() {
  return (
    <Suspense>
      <ProductsView />
    </Suspense>
  );
}
