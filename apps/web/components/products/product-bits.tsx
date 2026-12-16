import {
  Atom,
  BookOpen,
  Box,
  Car,
  Cpu,
  Database,
  FileText,
  Globe,
  GraduationCap,
  Network,
  Orbit,
  Package,
  RadioTower,
  Share2,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { ProductStage } from "@/lib/server/content";

/**
 * Icons staff can choose in /admin/products. Keep the keys stable: they are
 * stored on the row. An unknown key falls back to a plain box rather than
 * crashing the page, so removing one here never breaks a saved product.
 */
export const PRODUCT_ICONS: Record<string, LucideIcon> = {
  package: Package,
  orbit: Orbit,
  globe: Globe,
  network: Network,
  antenna: RadioTower,
  "file-text": FileText,
  "graduation-cap": GraduationCap,
  "shield-check": ShieldCheck,
  "share-2": Share2,
  "book-open": BookOpen,
  car: Car,
  cpu: Cpu,
  database: Database,
  atom: Atom,
  wrench: Wrench,
};

export const ICON_CHOICES = Object.keys(PRODUCT_ICONS);

export function ProductIcon({
  name,
  className,
  strokeWidth,
}: {
  name: string;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = PRODUCT_ICONS[name] ?? Box;
  return <Icon aria-hidden className={className} strokeWidth={strokeWidth} />;
}

/** Card header tints, cycled by position so staff never pick a colour. */
export const TINTS = ["bg-brand", "bg-brand-mid", "bg-brand-light", "bg-brand-deep", "bg-brand-strong"];

export const STAGE_LABEL: Record<ProductStage, string> = {
  available: "Available",
  beta: "Public beta",
  development: "In development",
  prototype: "Research prototype",
};

/** Status colours reuse the site's semantic tokens; never invent new ones. */
const STAGE_CLASS: Record<ProductStage, string> = {
  available: "bg-success-wash text-success",
  beta: "bg-warning-wash text-warning",
  development: "bg-brand-wash text-brand",
  prototype: "bg-brand-wash text-brand",
};

export function StatusBadge({ stage }: { stage: ProductStage }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold tracking-[0.09em] uppercase ${STAGE_CLASS[stage]}`}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {STAGE_LABEL[stage]}
    </span>
  );
}
