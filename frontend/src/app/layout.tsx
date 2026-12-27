import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import { Sidebar } from "@/common/components";
import { APP_NAME } from "@/config/app.config";
import { LeadsProvider } from "@/store/LeadsProvider";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
  description: "LinkedIn leads, follow-ups and conversations in one place",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="font-sans">
        <LeadsProvider>
          <div className="flex min-h-dvh flex-col lg:flex-row">
            <Suspense fallback={<div className="shrink-0 border-line bg-white max-lg:h-14 max-lg:border-b lg:w-60 lg:border-r" />}>
              <Sidebar />
            </Suspense>
            <main className="flex min-w-0 flex-1 flex-col gap-5 px-4 py-5 md:px-8 md:py-7">{children}</main>
          </div>
        </LeadsProvider>
      </body>
    </html>
  );
}
