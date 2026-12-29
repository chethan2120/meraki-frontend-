"use client";

import { useEffect } from "react";

/**
 * Last line of defence: used only when the site's own layout fails, so it carries its own page and styles.
 * It sends the customer home after a few seconds instead of leaving a blank "Application error" page.
 */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error);
    const t = setTimeout(() => window.location.replace("/"), 6000);
    return () => clearTimeout(t);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#fbf7f0", color: "#2a1d17", fontFamily: "Georgia, 'Times New Roman', serif", textAlign: "center", padding: 24 }}>
        <div style={{ maxWidth: 480 }}>
          <p style={{ letterSpacing: "0.3em", fontSize: 12, textTransform: "uppercase", color: "#9a7426", fontFamily: "system-ui, sans-serif" }}>Meraki Blends</p>
          <h1 style={{ fontWeight: 400, fontSize: 40, margin: "16px 0" }}>Something went <em style={{ color: "#9a7426" }}>wrong</em></h1>
          <p style={{ fontFamily: "system-ui, sans-serif", lineHeight: 1.6, color: "#5b4a40" }}>
            Sorry, the page stopped working. If you were paying, look in My account before you try again. Taking you to the home page in a few seconds.
          </p>
          {/* a plain link: the site's router may be the part that failed */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" style={{ display: "inline-block", marginTop: 28, padding: "14px 28px", background: "#2a1d17", color: "#fbf7f0", textDecoration: "none", letterSpacing: "0.2em", fontSize: 12, textTransform: "uppercase", fontFamily: "system-ui, sans-serif" }}>
            Go to home now
          </a>
        </div>
      </body>
    </html>
  );
}
