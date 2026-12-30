import CaveScene from "@/components/CaveScene";
import Contact from "@/components/Contact";
import Experience from "@/components/Experience";
import Hero from "@/components/Hero";
import Nav from "@/components/Nav";
import ProjectSection from "@/components/ProjectSection";
import Resume from "@/components/Resume";
import Skills from "@/components/Skills";
import { projects } from "@/data/portfolio";

export default function Home() {
  return (
    <>
      <Nav />
      <CaveScene>
        <Hero />
        <div id="projects">
          <h2 className="sr-only">Projects</h2>
          {projects.map((project) => (
            <ProjectSection key={project.name} project={project} />
          ))}
        </div>
        <Experience />
        <Skills />
        <Resume />
        <Contact />
      </CaveScene>
    </>
  );
}
