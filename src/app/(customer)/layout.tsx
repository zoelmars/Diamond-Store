import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { requireCustomer } from "@/server/guards";

export default async function CustomerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireCustomer();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader user={user} />
      <main className="container flex-1 py-8 sm:py-10">{children}</main>
      <SiteFooter />
    </div>
  );
}
