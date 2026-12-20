import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { GitHubStats } from "@/components/github-stats";
import { Employment } from "@/components/employment";
import { About } from "@/components/about";
import { Projects } from "@/components/projects";
import { Blog } from "@/components/blog";
import { Contact } from "@/components/contact";

// Refresh promptly after the first runtime sync, even when built without Redis.
export const revalidate = 60;

export default function Home() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <Hero />
      <Projects />
      <Employment />
      <About />
      <Blog />
      <GitHubStats />
      <Contact />
    </main>
  );
}
