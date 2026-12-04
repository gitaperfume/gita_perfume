"use client";

import "./globals.css";
import { sans, serif } from "@/lib/fonts";

// Shown only when the root layout itself fails, so it renders its own <html> and <body>.
// The language is unknown here: Indonesian first, English underneath (like not-found.tsx).
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="id" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <title>Terjadi kesalahan | Gita Perfume Bottle</title>
        <section className="section">
          <div className="container narrow" style={{ textAlign: "center" }}>
            <h1>Terjadi kesalahan</h1>
            <p className="lead">
              Halaman gagal dimuat. Silakan coba lagi.
              <br />
              <span className="muted" lang="en">
                Something went wrong. Please try again.
              </span>
            </p>
            <button type="button" className="btn" onClick={() => retry()}>
              Coba lagi / Try again
            </button>
          </div>
        </section>
      </body>
    </html>
  );
}
