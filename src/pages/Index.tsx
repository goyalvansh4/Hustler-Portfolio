import { useEffect, useState } from "react";
import { Navbar }      from "@/components/portfolio/Navbar";
import { Hero }        from "@/components/portfolio/Hero";
import { About }       from "@/components/portfolio/About";
import { Experience }  from "@/components/portfolio/Experience";
import { Projects }    from "@/components/portfolio/Projects";
import { Skills }      from "@/components/portfolio/Skills";
import { Contact }     from "@/components/portfolio/Contact";
import { Chatbot }     from "@/components/portfolio/Chatbot";
import { WelcomeGate } from "@/components/portfolio/WelcomeGate";

const Index = () => {
  const [gateVisible, setGateVisible] = useState(
    () => sessionStorage.getItem("dev-zone-visited") !== "true"
  );

  useEffect(() => {
    document.title = "Vansh Gupta — Full Stack Engineer";
    const setMeta = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setMeta(
      "description",
      "Vansh Gupta — Full Stack Engineer in Roorkee, India. React, Next.js and TypeScript on the frontend; NestJS, GraphQL, Prisma, Postgres, Kafka and OpenSearch behind it. Open to work."
    );
  }, []);

  const handleGateComplete = () => {
    sessionStorage.setItem("dev-zone-visited", "true");
    setGateVisible(false);
  };

  return (
    <>
      {gateVisible && <WelcomeGate onEnter={handleGateComplete} />}
      <main className="relative">
        <Navbar />
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Contact />
        <Chatbot />
      </main>
    </>
  );
};

export default Index;
