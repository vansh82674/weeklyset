import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SyncEngine from "@/components/SyncEngine";
import BottomNav from "@/components/BottomNav";
import { Toaster } from "react-hot-toast";
import SmoothScroll from "@/components/SmoothScroll";
import { ThemeProvider } from "@/components/ThemeProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WeeklySet",
  description: "The zero-latency, distraction-free workout tracker designed for the gym.",
  manifest: "/manifest.json",
};


export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <SmoothScroll>
            {/* Premium CSS Mesh Gradient Background */}
            <div className="fixed inset-0 -z-10 h-full w-full bg-background transition-colors duration-500">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))] dark:bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]" />
              <div className="absolute bottom-0 left-[-20%] right-0 top-[-10%] h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle_farthest-side,rgba(255,0,182,.1),rgba(255,255,255,0))] dark:bg-[radial-gradient(circle_farthest-side,rgba(255,0,182,.15),rgba(255,255,255,0))]" />
              <div className="absolute bottom-[-20%] right-[-10%] h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle_farthest-side,rgba(0,163,255,.1),rgba(255,255,255,0))] dark:bg-[radial-gradient(circle_farthest-side,rgba(0,163,255,.15),rgba(255,255,255,0))]" />
            </div>

            <SyncEngine />
          <div className="flex-1 pb-24">
            {children}
          </div>
          <BottomNav />
          <Toaster position="top-center" toastOptions={{
            style: {
              background: 'rgba(20, 20, 20, 0.8)',
              color: '#fff',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '16px'
            }
          }} />
          </SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  );
}
