import { useEffect, useRef, useState } from "react";
import { slides } from "./slides";
import classPageImage from "./assets/cse13-groups.png";
import calendarImage from "./assets/calendar-month.png";
import "./DueDeskStory.css";

const team = [
  { roll: 21, name: "Shivam Yadav" }, { roll: 22, name: "Shivang Mishra" },
  { roll: 23, name: "Shivangi Tiwari" }, { roll: 24, name: "Shivangi Tiwari" },
  { roll: 25, name: "Shivani" }, { roll: 26, name: "Shivani Verma" },
  { roll: 27, name: "Shivank Tiwari" }, { roll: 28, name: "Shivansh Dubey" },
  { roll: 29, name: "Shivansh Kushwadhan" }, { roll: 30, name: "Shivansh Pandey" },
];
const roman = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];
const profiles = [
  { amp: 88, freq: 1.1, phase: 0.2, tilt: -15 }, { amp: 36, freq: 2.3, phase: 1.4, tilt: 24 },
  { amp: 72, freq: 1.5, phase: 2.2, tilt: -8 }, { amp: 48, freq: 2.8, phase: 0.6, tilt: 18 },
  { amp: 92, freq: 1.2, phase: 3.1, tilt: -18 }, { amp: 60, freq: 2.0, phase: 4.0, tilt: 12 },
  { amp: 34, freq: 3.1, phase: 2.6, tilt: -9 }, { amp: 84, freq: 1.35, phase: 5.3, tilt: 16 },
  { amp: 52, freq: 2.55, phase: 1.0, tilt: -22 }, { amp: 96, freq: 1.0, phase: 3.8, tilt: 8 },
  { amp: 66, freq: 1.8, phase: 5.5, tilt: -12 },
];
const particles = Array.from({ length: 64 * 11 }, (_, index) => {
  const column = index % 64;
  const row = Math.floor(index / 64);
  const noise = ((index * 9301 + 49297) % 233280) / 233280;
  return { index, column, row, noise, bit: noise > 0.5 ? "1" : "0" };
});

export default function DueDeskStory() {
  const deckRef = useRef<HTMLDivElement>(null);
  const binaryRef = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState(0);
  const go = (index: number) => deckRef.current?.querySelector<HTMLElement>(`[data-index="${Math.max(0, Math.min(index, slides.length))}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    const pages = Array.from(deck.querySelectorAll<HTMLElement>(".dd-scene"));
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index || 0));
    }), { root: deck, threshold: 0.48 });
    pages.forEach((page) => observer.observe(page));
    const onKey = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowRight", "PageDown"].includes(event.key)) { event.preventDefault(); go(active + 1); }
      if (["ArrowUp", "ArrowLeft", "PageUp"].includes(event.key)) { event.preventDefault(); go(active - 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => { observer.disconnect(); window.removeEventListener("keydown", onKey); };
  }, [active]);

  useEffect(() => {
    const deck = deckRef.current;
    const svg = binaryRef.current;
    if (!deck || !svg) return;
    const pages = Array.from(deck.querySelectorAll<HTMLElement>(".dd-scene"));
    const glyphs = Array.from(svg.querySelectorAll<SVGTextElement>("[data-glyph]"));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let lastPaint = 0;
    const draw = (time: number) => {
      if (time - lastPaint < 32) { frame = window.requestAnimationFrame(draw); return; }
      lastPaint = time;
      let from = 0;
      while (from < pages.length - 1 && deck.scrollTop >= pages[from + 1].offsetTop - 1) from++;
      const to = Math.min(pages.length - 1, from + 1);
      const span = pages[to].offsetTop - pages[from].offsetTop;
      const blend = reduceMotion || span <= 0 ? 0 : Math.max(0, Math.min(1, (deck.scrollTop - pages[from].offsetTop) / span));
      const a = profiles[from], b = profiles[to];
      const amp = a.amp + (b.amp - a.amp) * blend;
      const freq = a.freq + (b.freq - a.freq) * blend;
      const phase = a.phase + (b.phase - a.phase) * blend;
      const tilt = a.tilt + (b.tilt - a.tilt) * blend;
      const motion = reduceMotion ? 0 : time * 0.00028;
      glyphs.forEach((glyph, i) => {
        const p = particles[i];
        const u = p.column / 63;
        const x = 1440 * u + Math.sin(motion + p.row * 0.7 + u * 6) * 5;
        const curve = 438 + amp * Math.sin(u * Math.PI * 2 * freq + phase + motion) + amp * 0.26 * Math.sin(u * Math.PI * 6 + phase * 0.65 - motion * 0.6) + tilt * (u - 0.5);
        const rowOffset = (p.row - 5) * 12;
        const y = curve + rowOffset + Math.sin(motion * 1.7 + u * 9 + p.row) * 5;
        const density = Math.max(0.1, 0.76 - Math.abs(p.row - 5) * 0.105) * (0.7 + p.noise * 0.3);
        glyph.setAttribute("x", String(x));
        glyph.setAttribute("y", String(y));
        glyph.setAttribute("opacity", String(density));
        const bit = reduceMotion || Math.floor(time / 720) % 2 === 0 ? p.bit : (p.bit === "1" ? "0" : "1");
        if (glyph.textContent !== bit) glyph.textContent = bit;
      });
      frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return <div className="dd-app">
    <svg ref={binaryRef} className="dd-binary-field" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {particles.map((p) => <text key={p.index} data-glyph="" className={p.noise > .89 ? "dd-bit dd-bit-orange" : p.noise > .75 ? "dd-bit dd-bit-green" : "dd-bit"} x="0" y="0" fontSize={9 + Math.round(p.noise * 5)}>{p.bit}</text>)}
    </svg>
    <header className="dd-topbar">
      <a className="dd-logo" href="#top" onClick={(event) => { event.preventDefault(); go(0); }}><i aria-hidden="true" />DueDesk</a>
      <nav className="dd-chapters" aria-label="Presentation chapters">
        {slides.map((slide, index) => <a key={slide.number} className={active === index + 1 ? "is-active" : ""} href={`#chapter-${index + 1}`} onClick={(event) => { event.preventDefault(); go(index + 1); }} aria-label={`Roll ${slide.roll}: ${slide.speaker.title}`}>{roman[index]}</a>)}
        <a href="#about" onClick={(event) => { event.preventDefault(); document.getElementById("about")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>about</a>
      </nav>
      <a className="dd-open" href="https://duedesk-app.pages.dev/" target="_blank" rel="noreferrer">Open DueDesk ↗</a>
    </header>

    <main className="dd-deck" ref={deckRef}>
      <section className="dd-scene dd-cover-scene" data-index="0" id="top">
        <article className="dd-story-card dd-cover-card">
          <div className="dd-card-top"><span>CLASS PROJECT · CSE B.TECH</span><span>GROUP 03</span></div>
          <h1>DueDesk</h1>
          <p className="dd-cover-line">Assignments, resources<br/>and schedules in one place.</p>
          <p className="dd-cover-course">CSE B.Tech · Section 13 · Group 3</p>
          <p className="dd-cover-label">PRESENTING TEAM</p>
          <ul className="dd-team">{team.map((member) => <li key={member.roll}><span>{member.roll}</span>{member.name}</li>)}</ul>
          <p className="dd-scroll-cue">↓ &nbsp; scroll to follow the story</p>
        </article>
        <Stage slide={null} />
      </section>

      {slides.map((slide, index) => <section className="dd-scene" data-index={index + 1} id={`chapter-${index + 1}`} key={slide.number}>
        <article className="dd-story-card">
          <div className="dd-card-top"><span>{roman[index]} / x · {slide.chapter}</span><span>{slide.english}</span></div>
          <h2 className={slide.statement.length > 20 ? "dd-heading-long" : ""}>{slide.statement}</h2>
          <p className="dd-card-intro">{slide.speaker.topic}</p>
          <ul className="dd-points">{slide.speaker.bullets.slice(0, 3).map((point) => <li key={point}>{point}</li>)}</ul>
          <footer className="dd-speaker"><span>ROLL {slide.roll} · {slide.name}</span><span>{slide.duration}</span></footer>
          <details className="dd-script"><summary>Speaker script · {slide.speaker.title}</summary><p>{slide.script}</p><small>{slide.cue}</small></details>
        </article>
        <Stage slide={slide} />
      </section>)}
      <footer className="dd-end" id="about"><span>DueDesk · Group 3</span><a href="https://duedesk-app.pages.dev/" target="_blank" rel="noreferrer">Open app ↗</a><button type="button" onClick={() => go(0)}>Back to the beginning ↑</button></footer>
    </main>
    <nav className="dd-controls" aria-label="Presentation controls"><button type="button" onClick={() => go(active - 1)} aria-label="Previous page">↑</button><span>{String(active).padStart(2, "0")} / 10</span><button type="button" onClick={() => go(active + 1)} aria-label="Next page">↓</button></nav>
  </div>;
}

function Stage({ slide }: { slide: typeof slides[number] | null }) {
  if (!slide) return <aside className="dd-stage" aria-label="DueDesk app screenshots">
    <div className="dd-stage-paper dd-cover-stage"><div className="dd-document-head"><b>DueDesk</b><span>CSE 13 · CLASS SPACE</span></div>
      <figure className="dd-stage-image dd-class-image"><img src={classPageImage} alt="DueDesk CSE 13 class page with resources and lab groups"/><figcaption>CLASS WORK · RESOURCES</figcaption></figure>
      <figure className="dd-stage-image dd-calendar-image"><img src={calendarImage} alt="DueDesk calendar month view"/><figcaption>CALENDAR · MONTH VIEW</figcaption></figure>
    </div>
  </aside>;

  if (slide.kind === "work") return <aside className="dd-stage"><div className="dd-stage-paper dd-app-shot"><div className="dd-document-head"><b>DueDesk</b><span>CLASS WORK</span></div><img src={classPageImage} alt="DueDesk CSE 13 class page with resources and lab groups"/><p>CSE 13 · Class work and resources</p></div></aside>;
  if (slide.kind === "calendar") return <aside className="dd-stage"><div className="dd-stage-paper dd-calendar-shot"><div className="dd-document-head"><b>Calendar</b><span>MONTH · AGENDA</span></div><img src={calendarImage} alt="DueDesk calendar month view"/><p>Today’s timetable · due work · events</p></div></aside>;
  if (slide.kind === "problem") return <aside className="dd-stage"><div className="dd-visual dd-problem-visual"><span>AFTER AN ASSIGNMENT IS ANNOUNCED</span><div className="dd-chat-bubble">What do we<br/><b>have to do?</b></div><div className="dd-floating-note">instructions ↗</div><div className="dd-floating-note dd-note-two">where’s the file?</div><div className="dd-dashed-line"/></div></aside>;
  if (slide.kind === "people") return <aside className="dd-stage"><div className="dd-visual dd-people-visual"><span className="dd-visual-label">ONE CLASS · THREE NEEDS</span><div className="dd-people-grid"><div><b>01</b><strong>STUDENTS</strong><p>Find work and material</p></div><div><b>02</b><strong>TEACHERS + CRs</strong><p>Share class updates</p></div><div><b>03</b><strong>CLASS ADMINS</strong><p>Organize and review</p></div></div></div></aside>;
  if (slide.kind === "concept") return <aside className="dd-stage"><div className="dd-visual dd-concept-visual"><span className="dd-visual-label">A SHARED CLASS SPACE</span><div className="dd-concept-stack"><div>WORK <small>assignments · labs · tests</small></div><div>RESOURCES <small>notes · manuals · syllabus</small></div><div>SCHEDULE <small>timetable · calendar</small></div></div></div></aside>;
  if (slide.kind === "roles") return <aside className="dd-stage"><div className="dd-visual dd-roles-visual"><span className="dd-visual-label">ACCESS FOLLOWS CLASS ROLES</span><div className="dd-role owner"><b>OWNER</b><span>Classes · site-wide view</span></div><div className="dd-role admin"><b>CLASS ADMIN</b><span>Manage class · add teachers or CRs</span></div><div className="dd-role student"><b>STUDENTS</b><span>Find approved work and resources</span></div><div className="dd-role-connect"/></div></aside>;
  if (slide.kind === "review") return <aside className="dd-stage"><div className="dd-visual dd-review-visual"><span className="dd-visual-label">POST APPROVAL</span><div className="dd-review-flow"><div><b>01</b><strong>SUBMIT</strong><small>Student shares a post</small></div><i>→</i><div><b>02</b><strong>REVIEW</strong><small>Class admin checks</small></div><i>→</i><div><b>03</b><strong>SHARE</strong><small>Approved post appears</small></div></div><p>Review helps reduce bad or broken posts.</p></div></aside>;
  if (slide.kind === "tech") return <aside className="dd-stage"><div className="dd-visual dd-code-visual"><div className="dd-code-top"><i/><i/><i/><span>duedesk · app</span></div><pre><span>01</span>  import React from "react";{"\n"}<span>02</span>  type ClassTask = &#123;{"\n"}<span>03</span>    title: string;{"\n"}<span>04</span>    dueDate: Date;{"\n"}<span>05</span>    resources: Link[];{"\n"}<span>06</span>  &#125;;{"\n"}<span>07</span>  export default DueDesk;</pre><div className="dd-stack-tags"><b>React + TypeScript</b><b>Supabase</b><b>Cloudflare Pages</b></div><p>TSX · TS · SQL · JSON · installable web app</p></div></aside>;
  if (slide.kind === "attendance") return <aside className="dd-stage"><div className="dd-visual dd-attendance-visual"><span className="dd-visual-label">A FEATURE BUILT, THEN SWITCHED OFF</span><div className="dd-off-mark">OFF</div><strong>Attendance tracker</strong><p>The college already has its own attendance system.</p><div className="dd-status-line"><i/>Assignments · resources · schedules stay in focus</div></div></aside>;
  if (slide.kind === "close") return <aside className="dd-stage"><div className="dd-stage-paper dd-end-stage"><div className="dd-document-head"><b>CSE 13</b><span>ONE PLACE TO CHECK</span></div><img src={calendarImage} alt="DueDesk calendar month view"/><div className="dd-end-route"><span>CLASS</span> → <span>RESOURCES</span> → <span>CALENDAR</span></div><small>Reminders and calendar sharing are proposed next steps.</small></div></aside>;
  return <aside className="dd-stage"><div className="dd-visual dd-stack-visual"><span className="dd-visual-label">DUE DESK · ONE WORKSPACE</span><div className="dd-stack-mark"><b>Due</b><i>Desk</i></div><p>Class work, resources and schedules brought together.</p><div className="dd-stage-link">duedesk-app.pages.dev ↗</div></div></aside>;
}
