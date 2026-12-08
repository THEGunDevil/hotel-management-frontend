import Header from "@/components/Header";
import Footer from "@/components/Footer";

// Public website: header + page + footer. The admin area has its own layout.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
