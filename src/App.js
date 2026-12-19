import Journey from "./Journey";
import { useState } from "react";
import Heading from "./Heading";
import {
  ArrowUpRight,
  ArrowDown,
  Linkedin,
  Github,
  Mail,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";
import Sculpture from "./Sculpture";
import { useTheme } from "./context/ThemeContext";
import Skills from "./components/Skills";
import Experience from "./components/Experience";
import profile from "./assets/profile.webp";
import "./App.css";
import "./Journey.css";

const links = {
  hero: "Home",
  projects: "Projects",
  experience: "Experience",
  skills: "Skills",
};
const socials = [
  ["GitHub", Github, "https://github.com/onlypd"],
  ["LinkedIn", Linkedin, "https://in.linkedin.com/in/param-dange-27a2bb29a"],
  ["Email", Mail, "mailto:paramdange03@gmail.com"],
];
function Navigation({ active }) {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  return (
    <header onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <div
        className="wrap bar"
        onClick={(e) => e.target.closest("a") && setOpen(false)}
      >
        <a className="brand" href="#hero" aria-label="Param Dange home">
          PD<span>.</span>
        </a>
        <nav className={open ? "open" : ""}>
          {Object.entries(links).map(([id, label]) => (
            <a
              key={id}
              aria-current={active === id ? "location" : undefined}
              href={"#" + id}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="actions">
          <button aria-label="Change color theme" onClick={toggleTheme}>
            {theme === "dark" ? <Sun /> : <Moon />}
          </button>
          <a href="#contact" className="pill">
            Let’s talk <ArrowUpRight />
          </a>
          <button
            className="menu"
            aria-label="Navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}

const work = [
  [
    "RoboRewards",
    "I built the point-of-sale module for a loyalty platform, connecting checkout workflows with the rewards program.",
    "ASP.NET MVC · C# · SQL Server · Entity Framework · Bootstrap · jQuery",
  ],
  [
    "AI Data Talk",
    "For a Microsoft project, I built an admin panel with role-based permissions and a module that transcribes recorded conversations and analyzes emotion.",
    ".NET Core · C# · Speech-to-text · AI",
  ],
  [
    "Binary analysis",
    "I developed a freelance desktop tool for finding byte patterns and studying software behavior in a controlled debugging environment.",
    "C# · .NET · Memory analysis",
  ],
];
function Projects() {
  return (
    <section className="section wrap" id="projects">
      <Heading as="h2">Selected projects</Heading>
      {work.map(([title, copy, stack], i) => (
        <article key={title}>
          <div className={"visual v" + i} aria-hidden="true">
            {i === 0 ? (
              <b>
                RoboRewards
                <br />
                •••• 0428
              </b>
            ) : i === 1 ? (
              Array.from({ length: 49 }, (_, j) => (
                <i
                  key={j}
                  style={{
                    animationDelay: -j * 0.173 + "s",
                    height:
                      5 +
                      65 * Math.abs(Math.sin(j * 0.33) * Math.sin(j * 0.069)) +
                      "%",
                  }}
                />
              ))
            ) : (
              <b>
                01001101
                <br />
                10110110
                <br />
                00101011
              </b>
            )}
          </div>
          <div>
            <small>0{i + 1} / 03</small>
            <h3>{title}</h3>
            <p>{copy}</p>
            <strong>{stack}</strong>
          </div>
        </article>
      ))}
    </section>
  );
}

// Section changes only update the navigation and scenery.
function JourneyNavigation() {
  const [active, setActive] = useState("hero");
  return (
    <>
      <Navigation active={active} />
      <Journey world={active} onChange={setActive} />
    </>
  );
}

export default function App() {
  return (
    <>
      <JourneyNavigation />
      <main>
        <section id="hero">
          <div className="wrap intro">
            <div className="copy">
              <div className="status">Available for opportunities</div>
              <Heading as="h1">Param Dange</Heading>
              <div className="role">Software Developer</div>
              <p>
                I build full-stack web applications with .NET, C# and SQL
                Server, from database design to user interfaces.
              </p>
              <div className="actions">
                <a className="pill primary" href="#projects">
                  View projects <ArrowDown />
                </a>
                <a className="pill" href="#contact">
                  Contact me <ArrowUpRight />
                </a>
              </div>
            </div>
            <Sculpture />
            <div className="base">
              <a href="#projects">
                <ArrowDown /> Scroll to explore
              </a>
              <div className="actions">
                {socials.map(([name, Icon, url]) => (
                  <a key={name} href={url} aria-label={name}>
                    <Icon />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
        <Projects />
        <Experience />
        <Skills />
      </main>
      <footer id="contact">
        <img
          src={profile}
          alt="Param Dange"
          width="100"
          height="100"
          loading="lazy"
          decoding="async"
        />
        <Heading as="h2">Let’s talk</Heading>
        <a className="pill primary" href={socials[2][2]}>
          paramdange03@gmail.com <ArrowUpRight />
        </a>
        <div className="actions">
          {[
            ...socials.slice(0, 2),
            ["Instagram", null, "https://instagram.com/onlypd__"],
          ].map(([name, , url]) => (
            <a key={name} href={url}>
              {name}
            </a>
          ))}
        </div>
        <a href="#hero">Back to top ↑</a>
      </footer>
    </>
  );
}
