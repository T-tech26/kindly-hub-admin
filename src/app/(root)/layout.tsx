import SideNav from "@/components/SideNav";
import { DataProvider } from "@/context/DataContext";
import { Metadata } from "next";


export const metadata: Metadata = {
  title: "Kindly Hub | Admin dashboard",
  description: "Admin dashboard for the Kindly Hub demo site: manage news items and sample feedback stories.",
  icons: {
    icon: '/icon.png',
    shortcut: '/icon.png'
  }
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <DataProvider>
      <section className="flex h-screen w-full overflow-hidden">
          <SideNav />
          {children}
      </section>
    </DataProvider>
  );
}
