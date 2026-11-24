import SiteFooter from "@/components/shared/site-footer";
import SiteHeader from "@/components/shared/site-header";

export default function PublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
