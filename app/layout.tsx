import type { Metadata } from "next";
import "./globals.css";
import "./tickify.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://vibepass-events.rahmansharmin.chatgpt.site"),
  title: "VibePass — Events That Hit Different",
  description: "Explore 10 upcoming Dhaka events, with dates, venues, entry details and original booking links checked on 27 November 2026.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    title: "VibePass — Events That Hit Different",
    description: "10 upcoming events worth leaving the group chat for. Explore music, fashion, culture, tech and art in Dhaka.",
    url: "/",
    siteName: "VibePass",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "VibePass — Events that hit different." }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VibePass — Events That Hit Different",
    description: "Your vibrant door to Bangladesh’s best experiences.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
