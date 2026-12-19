import { useLayoutEffect, useRef, useState } from "react";
import { startCompanion } from "./Companion";

function Horizon({ world }) {
  return (
    <div className={"horizon land-" + world}>
      {world === "hero" &&
        [0, 1, 2].map((n) => (
          <b
            className="meteor"
            key={n}
            style={{ top: 15 + n * 24 + "%", animationDelay: -n * 3 + "s" }}
          />
        ))}
      {world === "projects" && (
        <div className="planet">
          <b />
          <b />
          <b />
        </div>
      )}
      {world === "experience" &&
        [0, 1, 2, 3, 4].map((n) => (
          <svg
            key={n}
            className="maple"
            style={{
              left: [1, 79, 93, 6, 66][n] + "%",
              animationDelay: -n * 3.1 + "s",
            }}
            viewBox="0 0 100 110"
          >
            <path
              fill="currentColor"
              d="M50 0 60 21 69 16 64 47 80 31 82 40 99 37 94 54 100 58 74 78 78 87 52 83 53 108 48 108 49 83 22 87 26 78 0 58 6 54 1 37 18 40 20 31 36 47 31 16 40 21Z"
            />
            <path
              fill="none"
              stroke="#462407"
              d="M50 84V15M50 73 17 50M50 73 83 50"
            />
          </svg>
        ))}
      {world === "skills" && (
        <div className="aurora">
          <b />
          <b />
          <b />
        </div>
      )}
      {world === "contact" && (
        <div className="flock">
          {[0, 1, 2, 3, 4].map((n) => (
            <b
              key={n}
              style={{
                left: n * 5 + "vw",
                top: Math.abs(2 - n) * 23,
                animationDelay: -n * 0.41 + "s",
              }}
            />
          ))}
        </div>
      )}
      {["experience", "skills", "contact"].includes(world) && (
        <svg
          className="ridges"
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
        >
          <path
            fill="currentColor"
            opacity=".18"
            d="M0 15 163 91 263 58 455 146 658 94 840 130 922 82 982 106 1260 22 1440 91V260H0Z"
          />
          <path
            fill="currentColor"
            opacity=".3"
            d="M0 99 140 70 312 146 491 122 643 180 865 141 963 160 1104 114 1199 144 1440 60V260H0Z"
          />
          <path
            fill="var(--bg)"
            d="M0 154 183 132 412 200 596 162 819 218 944 170 1113 202 1440 121V260H0Z"
          />
        </svg>
      )}
    </div>
  );
}

function Portal({ onDone }) {
  return (
    <div
      className="portal"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) onDone();
      }}
    >
      <div className="gate" />
      <div className="gate second" />
      {Array.from({ length: 68 }, (_, i) => (
        <b
          key={i}
          style={{
            "--angle": i * 137.51 + "deg",
            "--lag": (i % 12) * 21 + "ms",
            "--length": 3 + (i % 9) + "vmax",
          }}
        />
      ))}
    </div>
  );
}

const particles = Array.from({ length: 105 }, (_, i) => (
  <i
    key={i}
    style={{
      left: ((i * 37.27) % 100) + "%",
      top: ((i * 61.83) % 100) + "%",
      animationDelay: -i * 1.378 + "s",
      "--speed": 0.65 + (i % 9) * 0.1,
    }}
  />
));

const revealTargets =
  ".copy,.art,h2,article,.experience-card,.skill-card,.experience-tech,footer";
export default function Journey({ world, onChange }) {
  const bot = useRef(null);
  const route = useRef(null);
  const [transition, setTransition] = useState(0);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const sections = [...document.querySelectorAll("main > section,footer")];
    const journey = { section: "", x: 0.45, progress: 0 };
    let observer;
    if (window.IntersectionObserver) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            entry.target.classList.toggle("arrived", entry.isIntersecting);
          }
        },
        { rootMargin: "-46px 0px -62px 0px" },
      );
      document
        .querySelectorAll(revealTargets)
        .forEach((el) => observer.observe(el));
    }
    let stops, max, path;
    function measure() {
      max = Math.max(1, root.scrollHeight - window.innerHeight);
      stops = sections.map((s) =>
        Math.min(
          max,
          Math.max(0, s.getBoundingClientRect().top + window.scrollY - 75),
        ),
      );
      const edge = Math.min(0.3, Math.max(0.105, 90 / window.innerWidth));
      // Reverse direction at each section and leave room for the lamp at the end.
      const finish =
        1 - Math.max(edge, Math.min(0.31, 160 / window.innerWidth));
      path = [0.45, edge, 1 - edge, edge, finish, finish];
      scroll();
    }
    function scroll() {
      const y = Math.max(0, Math.min(window.scrollY, max));
      journey.progress = y / max;
      const chapter = stops.reduce(
        (idx, v, i) => (y + window.innerHeight * 0.41 >= v ? i : idx),
        0,
      );
      const name = sections[chapter].id;
      if (name !== journey.section) {
        if (journey.section) setTransition((v) => v + 1);
        journey.section = name;
        root.dataset.sky = name;
        onChange(name);
      }
      const start = stops.reduce((idx, v, i) => (y >= v ? i : idx), 0);
      const segment =
        (y - stops[start]) /
        Math.max(1, (stops[start + 1] ?? max) - stops[start]);
      journey.x = path[start] + (path[start + 1] - path[start]) * segment;
      route.current.style.setProperty("--distance", journey.progress);
    }
    // Coalesce scroll events without delaying the initial scene.
    let pending;
    function scheduleScroll() {
      if (pending !== undefined) return;
      pending = requestAnimationFrame(() => {
        pending = undefined;
        scroll();
      });
    }
    measure();
    const stop = startCompanion(bot.current, journey);
    const resize = window.ResizeObserver && new ResizeObserver(measure);
    resize?.observe(document.body);
    window.addEventListener("scroll", scheduleScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(pending);
      stop();
      observer?.disconnect();
      resize?.disconnect();
      window.removeEventListener("scroll", scheduleScroll);
      window.removeEventListener("resize", measure);
    };
  }, [onChange]);
  return (
    <div aria-hidden="true" className="journey">
      <div className="sky">
        <Horizon key={world} world={world} />
        {particles}
      </div>
      {transition > 0 && (
        <Portal key={transition} onDone={() => setTransition(0)} />
      )}
      <div className="floor" />
      <div ref={route} className="route" />
      <div className="companion" ref={bot}>
        <div className="sprite" />
        <canvas />
      </div>
    </div>
  );
}
