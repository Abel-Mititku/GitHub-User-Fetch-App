import Link from "next/link";
import "./globals.css"; // if you're using global styles
import GithubUser from "./component/UserFetch";
export const metadata = {
  title: "My App",
  description: "Learning Next.js",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex flex-col items-center mt-4 w-screen">
        <h1>GiHub user fetch app</h1>
        <GithubUser />
        <main style={{ padding: "20px" }}>{children}</main>
      </body>
    </html>
  );
}
