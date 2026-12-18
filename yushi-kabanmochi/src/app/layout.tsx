import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { PROVIDER, SERVICE_NAME } from "@/lib/public";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: SERVICE_NAME,
    template: `%s｜${SERVICE_NAME}`,
  },
  description: `金融機関向け資料のひな形と、かばんのレビュー伴走。事業計画パックと新規開拓フルセット。提供：${PROVIDER}`,
};

export const viewport: Viewport = {
  themeColor: "#0c1b2a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
