import type { Metadata } from "next";
import "./globals.css";
import { siteUrl } from "@/lib/config";
export const metadata: Metadata = {
  title: {
    default: "Qalma — Learn Islam clearly. Remember what you learn.",
    template: "%s · Qalma",
  },
  description:
    "Ask Islamic questions, explore trusted sources and scholarship, then use active recall to remember what you learn.",
  metadataBase: new URL(siteUrl()),
  applicationName: "Qalma",
  icons: {
    icon: [{ url: "/favicon-32.png", sizes: "32x32", type: "image/png" }],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    siteName: "Qalma",
    title: "Qalma — Learn Islam clearly. Remember what you learn.",
    description:
      "Islamic learning and research, with cited explanations, a native glossary and active recall.",
    images: [
      {
        url: "/brand/qalma-share.png",
        width: 501,
        height: 250,
        alt: "Official Qalma wordmark",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Qalma — Learn Islam clearly. Remember what you learn.",
    images: ["/brand/qalma-share.png"],
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {process.env.VERCEL_ENV === "production" ? (
          <main
            id="main"
            className="reading-column"
            style={{ padding: "80px 24px" }}
          >
            <h1>Qalma’s editorial preview is not published here.</h1>
            <p>
              This build contains material awaiting human review. Use the
              designated preview deployment for review; production publication
              is disabled.
            </p>
          </main>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
