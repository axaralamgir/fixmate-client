import NotFoundContent from "@/components/shared/not-found-content";
import SiteFooter from "@/components/shared/site-footer";
import SiteHeader from "@/components/shared/site-header";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        <NotFoundContent />
      </main>
      <SiteFooter />
    </div>
  );
}
