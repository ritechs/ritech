"use client";

/**
 * The last resort: an error in the root layout itself, where app/error.tsx
 * cannot help because the layout that renders it is the thing that failed.
 * It replaces the whole document, so it carries its own <html> and <body> and
 * cannot use the site's fonts, components or stylesheet — hence the inline
 * styles. Keep it plain; anything clever here has nothing to fall back on.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f7f6f5", color: "#202124", fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif" }}>
        <main style={{ maxWidth: "34rem", margin: "0 auto", padding: "6rem 1.5rem", textAlign: "center" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 400, margin: 0 }}>Something went wrong</h1>
          <p style={{ marginTop: "1rem", lineHeight: 1.7, color: "#55595e" }}>
            RiTECHS couldn&apos;t finish loading this page. Trying again usually works.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: "2rem", background: "#33404f", color: "#fff", border: 0, borderRadius: 7, padding: "0.8rem 1.4rem", fontSize: "0.9375rem", cursor: "pointer" }}
          >
            Try again
          </button>
          {error.digest && <p style={{ marginTop: "2.5rem", fontSize: "0.8125rem", color: "#686c71" }}>Reference {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}
