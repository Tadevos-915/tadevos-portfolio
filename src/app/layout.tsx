
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tadevos Tsaturyan | Creative Developer & Designer",
  description:
    "Personal portfolio of Tadevos Tsaturyan — Front-end Developer and Graphic Designer.",
  keywords: [
    "Tadevos Tsaturyan",
    "Front-end Developer",
    "Graphic Designer",
    "Portfolio",
    "Web Development",
  ],
  authors: [{ name: "Tadevos Tsaturyan" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hy">
      <body>{children}</body>
    </html>
  );
}
