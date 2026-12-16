import type { Metadata } from "next";
import Link from "next/link";
import { Instrument_Sans, Literata } from "next/font/google";
import { ThemeToggle } from "@/components/ThemeToggle";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "katex/dist/katex.min.css";
import "./globals.css";

const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });
const literata = Literata({ variable: "--font-literata", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Quantul",
  description: "Computación cuántica explicada con figuras que se pueden tocar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${instrument.variable} ${literata.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <header className="border-b border-line">
          <nav aria-label="Principal" className="mx-auto flex w-full max-w-6xl items-center gap-6 px-6 py-3">
            <Link href="/" className="font-semibold">Quantul</Link>
            <Link href="/laboratorio/" className="text-ink-muted hover:text-ink">Laboratorio</Link>
            <Link href="/glosario/" className="text-ink-muted hover:text-ink">Glosario</Link>
            <span className="ml-auto"><ThemeToggle /></span>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
