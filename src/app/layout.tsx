import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quantul",
  description: "Computación cuántica explicada con figuras que se pueden tocar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
