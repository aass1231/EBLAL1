import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LangProvider } from "./lib/i18n";
import { initSmoothScroll } from "./lib/smooth";
import Nav from "./components/Nav";
import Hero from "./sections/Hero";
import { About, Brands, Contact, Divisions, Equipment, Projects, Services } from "./sections/Sections";
import AnatomyExperience from "./anatomy/AnatomyExperience";

function Boot({ done }: { done: boolean }) {
  return (
    <div className={`boot ${done ? "done" : ""}`} aria-hidden={done} role="status">
      <div className="boot-bar"><i /></div>
      <p>EBLAL</p>
    </div>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const cleanup = initSmoothScroll();
    const timeout = new Promise((r) => setTimeout(r, 2500));
    Promise.race([document.fonts.ready, timeout]).then(() => {
      setReady(true);
      requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("orientationchange", onResize);
    return () => { cleanup(); window.removeEventListener("orientationchange", onResize); };
  }, []);

  return (
    <LangProvider>
      <Boot done={ready} />
      <Nav />
      <main>
        <Hero />
        <About />
        <Divisions />
        <AnatomyExperience />
        <Equipment />
        <Brands />
        <Services />
        <Projects />
        <Contact />
      </main>
    </LangProvider>
  );
}
