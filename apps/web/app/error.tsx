"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { contact } from "@/lib/data/contact";

/**
 * Catches an error anywhere under the root layout, so a visitor sees the site
 * rather than Next.js's bare internal screen.
 *
 * The common one here is React error #412 ("Connection closed"): the streamed
 * response ends before React has finished with it — a dropped connection, a
 * proxy that rewrites or cuts the HTML, or the server restarting mid-request.
 * Nothing is wrong with the page itself, so `reset()` re-renders it and the
 * second attempt almost always works, which is why Try Again comes first.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // The digest is what ties this to the server log; the minified message alone says little.
    console.error("[page error]", error.digest ?? "(no digest)", error.message);
  }, [error]);

  return (
    <main id="main" className="flex flex-1 items-center bg-paper">
      <div className="container-site max-w-2xl py-20 text-center md:py-28">
        <h1 className="font-serif text-h2 font-normal text-ink [text-wrap:balance]">This page didn&apos;t finish loading</h1>
        <p className="mt-4 text-[1.0625rem] leading-relaxed text-muted-ink">
          The connection dropped before the page was complete. Nothing is lost — trying again usually works.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button size="lg" onClick={reset}>
            <RefreshCw aria-hidden /> Try Again
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/">Back to the Homepage</Link>
          </Button>
        </div>
        <p className="mt-10 text-sm text-faint-ink">
          If it keeps happening, let us know at{" "}
          <a href={`mailto:${contact.email}`} className="text-brand underline-offset-4 hover:underline">
            {contact.email}
          </a>
          {error.digest ? <> and quote reference {error.digest}.</> : "."}
        </p>
      </div>
    </main>
  );
}
