import type { Metadata } from "next";
import { Orbitron } from "next/font/google";
import "./globals.css";
import { SettingsProvider } from "@/context/SettingsContext";

// Configure the font
const orbitron = Orbitron({ subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "AURON - MCP Interface",
  description: "A command interface for the Multi-Tool MCP Agent",
 icons:{
  icon:"favicon.ico"
 }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* Apply the font class to the body */}
      <body className={orbitron.className}>
        <SettingsProvider>{children}</SettingsProvider>
      </body>
    </html>
  );
}