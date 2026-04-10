import "./globals.css";
import { Manrope } from "next/font/google";
import { AuthProvider } from "../context/AuthContext";
import { UserProvider } from "../context/UserContext";
import AppShell from "../components/AppShell";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata = {
  title: {
    default: "PySpeaker",
    template: "%s | PySpeaker",
  },
  description:
    "PySpeaker connects Python community organizers with verified speakers for talks, workshops, and meetups.",
  metadataBase: new URL(siteUrl),
  icons: {
    icon: "/favicon.ico",
  },
};

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={manrope.variable}>
        <AuthProvider>
          <UserProvider>
            <AppShell>
              {children}
            </AppShell>
          </UserProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
