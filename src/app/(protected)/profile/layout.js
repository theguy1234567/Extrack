import { AppSidebar } from "@/components/Sidebar/AppSidebar";
import Toolbar from "@/components/Toolbar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import "./globals.css";
import { UserProvider } from "@/context/UserContext";

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <UserProvider>
        <SidebarProvider>
          {/* Left */}
          <AppSidebar />

          {/* Right */}
          <div className="flex-1 flex   flex-col m-4">
            <Toolbar />

            <main className="flex-1 mt-5   ">{children}</main>
          </div>
        </SidebarProvider>
      </UserProvider>
    </div>
  );
}
