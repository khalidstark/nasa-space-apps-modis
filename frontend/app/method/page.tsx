import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";

export const metadata: Metadata = { title: "Method" };

// U6 builds the method page from /api/validation.
export default function MethodPage() {
  return (
    <>
      <Nav current="method" />
      <main className="wrap"><p className="hint">The method page is coming in U6.</p></main>
      <Footer />
    </>
  );
}
