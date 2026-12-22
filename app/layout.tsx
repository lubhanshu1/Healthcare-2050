import type { Metadata } from "next";
import "./globals.css";
import Workspace from "./components/Workspace";

export const metadata: Metadata = {
  title: "Healthcare Civilization 2050",
  description: "Explore digital humans, planetary networks and interactive health simulations by Lubhanshu.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><Workspace>{children}</Workspace></body></html>;
}
