import { Header } from "./Header";
import { Footer } from "./Footer";
import { ScrollProgress } from "./ui/ScrollProgress";
import { Analytics } from "./Analytics";

// Public website chrome. The admin dashboard (/admin) has its own layout.
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-sm focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <ScrollProgress />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <Analytics />
    </>
  );
}

