import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { CartDrawer } from "@/components/cart-drawer";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SHOP_NAME, SITE_URL } from "@/lib/shop-config";
import "./globals.css";

/** The font files come from npm, so there are no binary files to keep in the repository. */
const geologica = localFont({
  src: "../../node_modules/@fontsource-variable/geologica/files/geologica-latin-shrp-normal.woff2",
  weight: "100 900",
  variable: "--font-geologica",
});

/** Accented and Eastern European letters, downloaded only when a page uses them. */
const geologicaExt = localFont({
  src: "../../node_modules/@fontsource-variable/geologica/files/geologica-latin-ext-shrp-normal.woff2",
  weight: "100 900",
  variable: "--font-geologica-ext",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF",
    },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SHOP_NAME}: fine jewelry and wristwatches`, template: `%s | ${SHOP_NAME}` },
  description:
    "Rings, necklaces, earrings, bracelets, and wristwatches. Free delivery in the US, worldwide shipping available.",
};

export const viewport: Viewport = { themeColor: "#efdec3" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${geologica.variable} ${geologicaExt.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <a
          href="#main"
          className="btn btn-cobalt fixed top-2 left-2 z-50 -translate-y-20 focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <CartDrawer />
      </body>
    </html>
  );
}
