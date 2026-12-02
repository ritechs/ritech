import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * The RiTECHS logo. Both files are the same supplied lock-up at the same
 * size: full colour for light surfaces, and the white-wordmark version
 * (which keeps the colour orbit and dots) for dark surfaces.
 */
export function Logo({
  tone = "brand",
  className,
  priority = false,
}: {
  tone?: "brand" | "white";
  className?: string;
  priority?: boolean;
}) {
  const { logo } = siteConfig;
  return (
    <Link href="/" translate="no" className={cn("inline-flex shrink-0 rounded-sm", className)}>
      <Image
        src={tone === "white" ? logo.onDark : logo.onLight}
        alt={`${siteConfig.shortName} — ${siteConfig.name}`}
        width={logo.width}
        height={logo.height}
        priority={priority}
        className="h-full w-auto"
      />
    </Link>
  );
}
