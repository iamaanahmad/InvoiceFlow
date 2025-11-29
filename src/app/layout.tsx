import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import {
  Sidebar,
  SidebarProvider,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/logo";
import { Nav } from "@/components/nav";
import { UserNav } from "@/components/user-nav";

export const metadata: Metadata = {
  title: 'InvoiceFlow',
  description: 'Professional invoice generation and management.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <SidebarProvider>
          <div className="flex min-h-screen w-full bg-background">
            <Sidebar className="no-print">
              <div className="flex h-full flex-col">
                <SidebarHeader className="p-4">
                  <Logo />
                </SidebarHeader>
                <SidebarContent>
                  <Nav />
                </SidebarContent>
                <SidebarFooter>
                  <UserNav />
                </SidebarFooter>
              </div>
            </Sidebar>
            <SidebarInset>
              <main className="flex-1 p-4 sm:p-6 lg:p-8">
                {children}
              </main>
            </SidebarInset>
          </div>
        </SidebarProvider>
        <Toaster />
      </body>
    </html>
  );
}
