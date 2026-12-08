import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "QT City | عالمك يبدأ هنا", description: "عالم افتراضي اقتصادي واجتماعي باللغة العربية" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
