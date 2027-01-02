import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { PROVIDER, SERVICE_NAME, SITE_URL } from "@/lib/public";
import "./globals.css";

const DESCRIPTION = `金融機関へ持ち込む融資資料を、ご自身で仕上げるための伴走サポート。打ち合わせで、資料の精査とブラッシュアップを一緒に行います。ライトプランとプレミアムプラン。提供：${PROVIDER}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    locale: "ja_JP",
    siteName: SERVICE_NAME,
    title: SERVICE_NAME,
    description: DESCRIPTION,
    images: [{ url: "/images/ogp.png", width: 1200, height: 630, alt: SERVICE_NAME }],
  },
  twitter: { card: "summary_large_image" },
  title: {
    default: SERVICE_NAME,
    template: `%s｜${SERVICE_NAME}`,
  },
  description: DESCRIPTION,
};

export const viewport: Viewport = {
  themeColor: "#0c1b2a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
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
