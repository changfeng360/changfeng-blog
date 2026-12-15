"use client";

import { usePathname } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import AuroraParticles from "@/components/AuroraParticles";

export default function SiteFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  if (pathname === "/ds") return <main id="main">{children}</main>;

  return (
    <>
      {!isAdmin ? <AuroraParticles /> : null}
      {!isAdmin ? <Nav /> : null}
      <main id="main" className="relative z-10">
        {children}
      </main>
      {!isAdmin ? (
        <div className="relative z-10">
          <Footer />
        </div>
      ) : null}
    </>
  );
}
