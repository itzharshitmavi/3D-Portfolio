import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Code2,
  Cpu,
  GraduationCap,
  Layers,
  MapPin,
} from "lucide-react";
import { SiGithub } from "react-icons/si";
import { config } from "@/data/config";
import { SectionHeader } from "./section-header";
import SectionWrapper from "../ui/section-wrapper";
import Portrait from "./portrait";

const facts = [
  { Icon: GraduationCap, label: "Class of 2027", value: "B.Tech CSE" },
  { Icon: Award, label: "Technical Project Expo 2026", value: "First Prize" },
  { Icon: Code2, label: "Academic & personal projects", value: "Learning by building" },
  { Icon: MapPin, label: "Based in", value: "Meerut, Uttar Pradesh" },
];

const interests = [
  {
    Icon: Code2,
    title: "Full-stack development",
    description:
      "I enjoy building complete applications, connecting frontend interfaces to backend services, databases and REST APIs. I am interested in clean architecture, authentication, reliable data models and responsive user experiences.",
    technologies: ["React", "Next.js", "Django", "FastAPI", "Node.js", "ASP.NET Core"],
  },
  {
    Icon: Cpu,
    title: "Artificial intelligence",
    description:
      "I am exploring how AI can become a useful part of traditional software, from conversational interfaces to intelligent business workflows. My current interests include LLMs, AI agents, prompt engineering and LangGraph.",
    technologies: ["Python", "PyTorch", "Machine Learning", "LLMs", "AI Agents", "LangGraph"],
  },
  {
    Icon: Layers,
    title: "Software engineering",
    description:
      "I like understanding how systems work behind the scenes, solving programming problems, debugging failures and experimenting with new technologies. My projects include desktop applications, management systems and database-backed applications.",
    technologies: ["Java", "C", "JavaScript", "SQL", "OOP", "DSA", "Git", "GitHub"],
  },
];

const linkStyle =
  "inline-flex max-w-full items-center justify-center gap-2 rounded-full border border-border bg-background px-4 py-2.5 text-sm font-medium leading-snug transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function AboutSection() {
  return (
    <SectionWrapper id="about" className="relative z-10 mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 md:py-28">
      <SectionHeader
        id="about"
        title="About me"
        desc="My journey, what I build and the ideas that drive me."
        className="static mb-10"
      />

      <div className="grid min-w-0 gap-5 sm:gap-6">
        <div className="grid min-w-0 gap-6 rounded-3xl border border-border bg-background/95 p-5 sm:p-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:p-10">
          <div className="min-w-0">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">The person behind the code</p>
            <h3 className="text-2xl font-semibold leading-tight sm:text-3xl">Hi, I&apos;m Harshit Mavi.</h3>
            <p className="mt-5 break-words text-base leading-relaxed text-muted-foreground">
              I&apos;m a Computer Science and Engineering student (Class of 2027) passionate about <strong className="font-semibold text-foreground">full-stack development, artificial intelligence and building practical software solutions.</strong> I enjoy turning ideas into working applications and learning by actually building things.
            </p>
            <p className="mt-4 break-words text-base leading-relaxed text-muted-foreground">
              My development journey has involved frontend technologies, backend frameworks, databases, APIs, desktop applications and AI-powered systems. I&apos;m particularly interested in bringing these different pieces together into complete systems that solve meaningful problems, rather than treating each technology in isolation.
            </p>
            <p className="mt-4 break-words text-base leading-relaxed text-muted-foreground">
              I have explored Python, Java, JavaScript, C, SQL, React, Next.js, Django, FastAPI, Node.js, .NET, MongoDB, MySQL, PostgreSQL, Git, GitHub and AI/ML libraries through academic and personal projects. I continue to learn by building, testing and improving the applications I create.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href="#projects" className={linkStyle}>Explore my projects <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></Link>
              <Link href={config.social.github} target="_blank" rel="noreferrer" className={linkStyle}><SiGithub aria-hidden="true" className="size-4 shrink-0" /> My GitHub <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></Link>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <Portrait />
            <div className="portfolio-card-grid grid min-w-0 grid-cols-1 gap-3 min-[420px]:grid-cols-2">
              {facts.map(({ Icon, label, value }) => (
                <div key={label} className="portfolio-lift-card flex min-w-0 flex-col rounded-2xl border border-border bg-secondary/30 p-4">
                  <Icon aria-hidden="true" className="mb-3 size-5 shrink-0 text-primary" />
                  <p className="break-words text-base font-semibold leading-snug">{value}</p>
                  <p className="mt-1 break-words text-xs leading-relaxed text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
            <div className="min-w-0 rounded-2xl border border-border p-4 sm:p-5">
              <h4 className="text-sm font-semibold">Beyond coding</h4>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Exploring AI tools, personal projects and new technologies, meeting new people and travelling.</p>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Languages: English and Hindi</p>
            </div>
          </div>
        </div>

        <div className="min-w-0 rounded-3xl border border-border bg-background/95 p-5 sm:p-8 lg:p-10">
          <h3 className="text-xl font-semibold sm:text-2xl">What I love working on</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Frontend + backend + databases + APIs + AI — connected into practical software.</p>
          <div className="portfolio-card-grid mt-6 grid min-w-0 gap-4 md:grid-cols-3">
            {interests.map(({ Icon, title, description, technologies }) => (
              <article key={title} className="portfolio-lift-card flex h-full min-w-0 flex-col rounded-2xl border border-border bg-secondary/20 p-4 sm:p-5">
                <div className="mb-4 flex size-10 items-center justify-center rounded-xl border border-border bg-background"><Icon aria-hidden="true" className="size-5 text-primary" /></div>
                <h4 className="break-words text-lg font-semibold leading-snug">{title}</h4>
                <p className="mt-3 flex-1 break-words text-sm leading-relaxed text-muted-foreground">{description}</p>
                <ul aria-label={`${title} technologies`} className="mt-5 flex flex-wrap gap-1.5">
                  {technologies.map((technology) => <li key={technology} className="max-w-full break-words rounded-full border border-border bg-background px-2.5 py-1 text-xs leading-relaxed">{technology}</li>)}
                </ul>
              </article>
            ))}
          </div>
          <Link href="#skills" className={`${linkStyle} mt-5`}>Explore my full skill keyboard <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></Link>
        </div>

        <div className="portfolio-card-grid grid min-w-0 gap-4 md:grid-cols-2">
          <article className="portfolio-lift-card flex min-w-0 flex-col rounded-3xl border border-border bg-background/95 p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wider text-amber-600 dark:text-amber-400"><Award aria-hidden="true" className="size-5 shrink-0" /> A milestone I&apos;m proud of</div>
            <h3 className="mt-4 break-words text-xl font-semibold leading-snug sm:text-2xl">College ERP — First Prize</h3>
            <p className="mt-3 flex-1 break-words text-sm leading-relaxed text-muted-foreground">One of my proudest achievements was presenting my College ERP project at Technophalia Technical Project Expo 2026, where the project received First Prize. Building and presenting a system that connects academic workflows strengthened my interest in practical enterprise software.</p>
            <Link href="#projects" className={`${linkStyle} mt-5 self-start`}>Explore my ERP project <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></Link>
          </article>
          <article className="portfolio-lift-card flex min-w-0 flex-col rounded-3xl border border-border bg-background/95 p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400"><span className="hero-status-dot size-2 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" /> Currently building · In development</div>
            <h3 className="mt-4 break-words text-xl font-semibold leading-snug sm:text-2xl">LedgerX — My startup project</h3>
            <p className="mt-3 flex-1 break-words text-sm leading-relaxed text-muted-foreground">I&apos;m applying what I&apos;ve learned to LedgerX, an AI-powered enterprise ERP in development. My vision is to bring accounting, inventory, sales, purchases, CRM and other business workflows together, while exploring how AI can support reporting, insights and automation. I&apos;m documenting the product and engineering journey as it evolves.</p>
            <Link href="/blogs/ledgerx-startup-vision" className={`${linkStyle} mt-5 self-start`}>Read the LedgerX vision <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></Link>
          </article>
        </div>

        <div className="min-w-0 rounded-3xl border border-border bg-background/95 p-5 sm:p-8 lg:p-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">My approach to development</p>
          <blockquote className="mt-4 max-w-4xl border-l-2 border-primary pl-4 text-lg font-semibold leading-relaxed sm:pl-6 sm:text-2xl">
            Becoming a good developer is not just about writing code. It&apos;s about understanding problems, designing solutions, debugging failures, learning continuously and building software that provides real value.
          </blockquote>
          <p className="mt-5 max-w-4xl break-words text-sm leading-relaxed text-muted-foreground sm:text-base">My GitHub is a reflection of that journey — projects, experiments, learning, and occasionally a few bugs that somehow become features. I&apos;m always interested in learning from new challenges, collaborating with others and building something useful.</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link href="/resume" className={linkStyle}>View my résumé <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></Link>
            <Link href="#contact" className="inline-flex max-w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-medium leading-snug text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Let&apos;s connect <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></Link>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
