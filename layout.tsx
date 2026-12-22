import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bindass Enterprise | Digital Studio",
  description: "Websites, applications, business automation and digital growth solutions."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
