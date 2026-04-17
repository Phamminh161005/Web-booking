"use client";

import Header from "@/components/user/Header/page";
import Footer from "@/components/user/Footer";
import { usePathname } from "next/navigation";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  return (
    <div className={inter.className}>
      <Header />

      <main style={{ paddingTop: isHomePage ? 0 : "90px" }}>{children}</main>

      <Footer />
    </div>
  );
}
