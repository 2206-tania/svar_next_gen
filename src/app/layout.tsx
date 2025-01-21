import type { Metadata } from "next";
// import localFont from "next/font/local";
import "./globals.css";

// const geistSans = localFont({
//   src: "./fonts/GeistVF.woff",
//   variable: "--font-geist-sans",
//   weight: "100 900",
// });
// const geistMono = localFont({
//   src: "./fonts/GeistMonoVF.woff",
//   variable: "--font-geist-mono",
//   weight: "100 900",
// });

export const metadata: Metadata = {
  title: "SVAR",
  description: "SVAR Next Gen",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="w-full flex flex-col h-screen" >
        {/* <div className="box-border text-xl font-bold  p-2 border-black ">
          <img src="/SHL-LOGO-1.png" alt="Logo" className="h-6" />
        </div>
        <div className="h-full w-full bg-gray-100 "> */}
          {children}
        {/* </div> */}
      </body>
    </html>
  );
}
