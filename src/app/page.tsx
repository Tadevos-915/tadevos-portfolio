
"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  Code2,
  Palette,
  Gamepad2,
  Mail,
  Menu,
  X,
  Sparkles,
  Cpu,
  Layers3,
  Globe,
  FileText,
  ShieldCheck,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type Language = "hy" | "en" | "ru";
type ProjectCategory = "websites" | "games" | "design" | "other";

type Project = {
  id: string;
  title_hy: string;
  title_en: string;
  title_ru: string;
  description_hy: string | null;
  description_en: string | null;
  description_ru: string | null;
  category: ProjectCategory;
  external_url: string | null;
  file_url: string | null;
  thumbnail_url: string | null;
  file_type: string | null;
  is_visible: boolean;
  sort_order: number;
};

type TranslationItem = {
  home: string;
  about: string;
  skills: string;
  projects: string;
  contact: string;
  admin: string;
  hello: string;
  name: string;
  role: string;
  description: string;
  explore: string;
  aboutTitle: string;
  aboutText: string;
  skillsTitle: string;
  skillsText: string;
  projectsTitle: string;
  projectsText: string;
  emptyTitle: string;
  emptyText: string;
  loading: string;
  error: string;
  openProject: string;
  contactTitle: string;
  contactText: string;
  write: string;
  footer: string;
  categories: [string, string, string];
  categoryLabels: Record<ProjectCategory, string>;
};

const translations: Record<Language, TranslationItem> = {
  hy: {
    home: "Գլխավոր",
    about: "Իմ մասին",
    skills: "Հմտություններ",
    projects: "Նախագծեր",
    contact: "Կապ",
    admin: "Ադմին",
    hello: "Բարի Գալուստ",
    name: "ԹԱԴԵՎՈՍ ԾԱՏՈՒՐՅԱՆ",
    role: "Front-end Developer & Graphic Designer",
    description:
      "Ստեղծում եմ ժամանակակից թվային փորձառություններ՝ համադրելով ծրագրավորումը, դիզայնը և ստեղծագործական մտածողությունը։",
    explore: "Դիտել աշխատանքները",
    aboutTitle: "Իմ մասին",
    aboutText:
      "Ես գրաֆիկ դիզայներ և Front-end Developer եմ։ Սիրում եմ ստեղծել գեղեցիկ, ֆունկցիոնալ և ժամանակակից թվային լուծումներ։ Ինձ հետաքրքրում են նոր տեխնոլոգիաները, ինտերակտիվ կայքերը և ստեղծագործական նախագծերը։",
    skillsTitle: "Իմ հմտությունները",
    skillsText: "Տեխնոլոգիաներ և գործիքներ, որոնցով աշխատում եմ։",
    projectsTitle: "Իմ նախագծերը",
    projectsText: "Իմ ստեղծագործական և տեխնոլոգիական աշխատանքները։",
    emptyTitle: "Աշխատանքները շուտով այստեղ կլինեն",
    emptyText:
      "Այս բաժինը հետագայում կհամալրվի իմ կայքերով, խաղերով և դիզայնի աշխատանքներով։",
    loading: "Նախագծերը բեռնվում են...",
    error: "Չհաջողվեց բեռնել նախագծերը։ Խնդրում ենք փորձել կրկին։",
    openProject: "Դիտել նախագիծը",
    contactTitle: "Ստեղծե՞նք ինչ-որ հետաքրքիր բան",
    contactText:
      "Բաց եմ նոր նախագծերի, համագործակցության և հետաքրքիր գաղափարների համար։",
    write: "Գրել ինձ",
    footer: "Ստեղծված է ստեղծագործությամբ և կոդով։",
    categories: [
      "Վեբ ծրագրավորում",
      "Գրաֆիկ դիզայն",
      "Թվային ստեղծագործություն",
    ],
    categoryLabels: {
      websites: "Վեբ կայքեր",
      games: "Խաղեր",
      design: "Գրաֆիկ դիզայն",
      other: "Այլ",
    },
  },
  en: {
    home: "Home",
    about: "About",
    skills: "Skills",
    projects: "Projects",
    contact: "Contact",
    admin: "Admin",
    hello: "Wellcome",
    name: "TADEVOS TSATURYAN",
    role: "Front-end Developer & Graphic Designer",
    description:
      "I create modern digital experiences by combining programming, design and creative thinking.",
    explore: "Explore my work",
    aboutTitle: "About Me",
    aboutText:
      "I'm a graphic designer and Front-end Developer. I enjoy building beautiful, functional and modern digital experiences. I'm passionate about new technologies, interactive websites and creative projects.",
    skillsTitle: "My Skills",
    skillsText: "Technologies and tools I work with.",
    projectsTitle: "My Projects",
    projectsText: "My creative and technological work.",
    emptyTitle: "Projects coming soon",
    emptyText:
      "This space will grow with my websites, games and graphic design projects.",
    loading: "Loading projects...",
    error: "Could not load projects. Please try again.",
    openProject: "View project",
    contactTitle: "Let's create something great",
    contactText:
      "I'm open to new projects, collaborations and exciting ideas.",
    write: "Contact Me",
    footer: "Built with creativity and code.",
    categories: [
      "Web Development",
      "Graphic Design",
      "Digital Creativity",
    ],
    categoryLabels: {
      websites: "Websites",
      games: "Games",
      design: "Graphic Design",
      other: "Other",
    },
  },
  ru: {
    home: "Главная",
    about: "Обо мне",
    skills: "Навыки",
    projects: "Проекты",
    contact: "Контакты",
    admin: "Админ",
    hello: "Добро пожаловать",
    name: "ТАДЕВОС ЦАТУРЯН",
    role: "Front-end Developer & Graphic Designer",
    description:
      "Создаю современные цифровые решения, объединяя программирование, дизайн и творческое мышление.",
    explore: "Мои работы",
    aboutTitle: "Обо мне",
    aboutText:
      "Я графический дизайнер и Front-end Developer. Мне нравится создавать красивые, функциональные и современные цифровые решения. Меня интересуют новые технологии, интерактивные сайты и творческие проекты.",
    skillsTitle: "Мои навыки",
    skillsText: "Технологии и инструменты, с которыми я работаю.",
    projectsTitle: "Мои проекты",
    projectsText: "Мои творческие и технологические работы.",
    emptyTitle: "Проекты скоро появятся",
    emptyText:
      "Здесь будут размещены мои сайты, игры и работы по графическому дизайну.",
    loading: "Загрузка проектов...",
    error: "Не удалось загрузить проекты. Попробуйте еще раз.",
    openProject: "Посмотреть проект",
    contactTitle: "Создадим что-нибудь интересное",
    contactText:
      "Открыт для новых проектов, сотрудничества и интересных идей.",
    write: "Написать мне",
    footer: "Создано с творчеством и кодом.",
    categories: [
      "Веб-разработка",
      "Графический дизайн",
      "Цифровое творчество",
    ],
    categoryLabels: {
      websites: "Веб-сайты",
      games: "Игры",
      design: "Графический дизайн",
      other: "Другое",
    },
  },
};

const skills = [
  {
    name: "HTML5",
    group: "Development",
    level: "01",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg",
  },
  {
    name: "CSS3",
    group: "Development",
    level: "02",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg",
  },
  {
    name: "JavaScript",
    group: "Development",
    level: "03",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg",
  },
  {
    name: "TypeScript",
    group: "Development",
    level: "04",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg",
  },
 {
  name: "Next.js",
  group: "Development",
  level: "05",
  icon: "https://cdn.simpleicons.org/nextdotjs/FFFFFF",
},
  {
    name: "Adobe Photoshop",
    group: "Design",
    level: "06",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/photoshop/photoshop-original.svg",
  },
  {
    name: "Adobe Illustrator",
    group: "Design",
    level: "07",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/illustrator/illustrator-original.svg",
  },
  {
    name: "Figma",
    group: "Design",
    level: "08",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg",
  },
  {
    name: "CorelDRAW",
    group: "Design",
    level: "09",
    icon: "https://cdn.jsdelivr.net/npm/simple-icons@16.37.0/icons/coreldraw.svg",
  },
];

const navIds = ["home", "about", "skills", "projects", "contact"] as const;
const icons = [Code2, Palette, Gamepad2];

export default function Home() {
  const [lang, setLang] = useState<Language>("hy");
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState("");

  const t = translations[lang];
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadProjects() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("projects")
          .select(
            "id, title_hy, title_en, title_ru, description_hy, description_en, description_ru, category, external_url, file_url, thumbnail_url, file_type, is_visible, sort_order"
          )
          .eq("is_visible", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false });

        if (error) {
          throw error;
        }

        if (isMounted) {
          setProjects((data ?? []) as Project[]);
          setProjectsError("");
        }
      } catch (error) {
        console.error("Projects loading error:", error);

        if (isMounted) {
          setProjectsError(t.error);
        }
      } finally {
        if (isMounted) {
          setProjectsLoading(false);
        }
      }
    }

    loadProjects();

    return () => {
      isMounted = false;
    };
  }, [t.error]);

  const reveal = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 28 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.7 },
    },
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#050B18] text-white">
      {/* Background effects */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(40,130,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(40,130,255,0.045)_1px,transparent_1px)] bg-[size:55px_55px]" />
        <div className="absolute -left-40 top-40 h-96 w-96 rounded-full bg-blue-600/10 blur-[130px]" />
        <div className="absolute -right-40 top-[600px] h-96 w-96 rounded-full bg-cyan-500/10 blur-[130px]" />
      </div>

      {/* Navigation */}
      <header className="fixed top-0 z-50 w-full border-b border-white/[0.08] bg-[#050B18]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 md:px-10">
          <a href="#home" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/40 bg-blue-500/15 text-blue-300">
              <Code2 size={22} />
            </span>
            <span className="text-lg font-bold tracking-tight">
              TADEVOS<span className="text-blue-400">.</span>
            </span>
          </a>

          <nav className="hidden items-center gap-7 lg:flex">
            {navIds.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                className="text-sm text-slate-400 transition hover:text-blue-300"
              >
                {t[id]}
              </a>
            ))}

            <a
              href="/admin/login"
              className="flex items-center gap-2 rounded-lg border border-blue-400/25 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-300 transition hover:border-blue-400/50 hover:bg-blue-500/20 hover:text-white"
            >
              <ShieldCheck size={16} />
              {t.admin}
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-white/10 bg-white/[0.04] p-1">
              {(["hy", "en", "ru"] as Language[]).map((item) => (
                <button
                  key={item}
                  onClick={() => setLang(item)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-bold uppercase transition ${
                    lang === item
                      ? "bg-blue-500 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <button
              className="rounded-lg border border-white/10 p-2 lg:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="flex flex-col gap-1 border-t border-white/10 bg-[#081326] p-4 lg:hidden">
            {navIds.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-blue-500/10 hover:text-blue-300"
              >
                {t[id]}
              </a>
            ))}

            <a
              href="/admin/login"
              onClick={() => setMenuOpen(false)}
              className="mt-2 flex items-center gap-2 rounded-lg border border-blue-400/25 bg-blue-500/10 px-4 py-3 text-sm font-semibold text-blue-300 transition hover:bg-blue-500/20 hover:text-white"
            >
              <ShieldCheck size={17} />
              {t.admin}
            </a>
          </nav>
        )}
      </header>

      {/* Hero */}
      <section
        id="home"
        className="relative z-10 flex min-h-screen scroll-mt-24 items-center px-5 pb-20 pt-32 md:px-10"
      >
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={reveal}
            className="relative z-10"
          >
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-4 py-2 text-xs tracking-wide text-blue-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
              AVAILABLE FOR NEW PROJECTS
            </div>

            <p className="mb-3 text-lg text-slate-400">{t.hello}</p>

            <h1 className="text-4xl font-black leading-[1.12] tracking-tight sm:text-5xl md:text-6xl xl:text-7xl">
              {t.name.split(" ").slice(0, -1).join(" ")}
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
                {t.name.split(" ").slice(-1)}
              </span>
            </h1>

            <h2 className="mt-7 text-xl font-semibold text-blue-200 md:text-2xl">
              {t.role}
            </h2>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-400 md:text-lg">
              {t.description}
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#projects"
                className="group flex items-center gap-3 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold shadow-lg shadow-blue-600/20 transition hover:-translate-y-1 hover:bg-blue-500"
              >
                {t.explore}
                <ArrowRight
                  size={18}
                  className="transition group-hover:translate-x-1"
                />
              </a>

              <a
                href="#contact"
                className="rounded-xl border border-white/15 bg-white/[0.04] px-6 py-4 text-sm font-bold text-slate-200 transition hover:border-blue-400/50 hover:bg-blue-500/10"
              >
                {t.contact}
              </a>
            </div>

            <div className="mt-12 flex items-center gap-5">
              <a
                href="https://github.com/Tadevos-915"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="text-slate-400 transition hover:text-blue-300"
              >
                <Code2 size={22} />
              </a>
              <a
                href="https://www.linkedin.com/in/tadevos-tsaturyan-626340437/"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="text-slate-400 transition hover:text-blue-300"
              >
                <Globe size={22} />
              </a>
              <a
                href="mailto:tadevos517@gmail.com"
                aria-label="Email"
                className="text-slate-400 transition hover:text-blue-300"
              >
                <Mail size={22} />
              </a>
            </div>
          </motion.div>

          {/* Animated technology orb */}
          <div className="relative flex min-h-[380px] items-center justify-center md:min-h-[520px]">
            <motion.div
              animate={
                reduceMotion
                  ? {}
                  : { y: [0, -18, 0], rotate: [0, 5, 0] }
              }
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="relative flex aspect-square w-[min(82vw,430px)] items-center justify-center"
            >
              <div className="absolute inset-0 rounded-full border border-blue-400/20" />
              <div className="absolute inset-[9%] rounded-full border border-cyan-300/20" />
              <div className="absolute inset-[19%] rounded-full border border-blue-300/20" />

              <motion.div
                animate={reduceMotion ? {} : { rotate: 360 }}
                transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border border-dashed border-blue-400/30"
              />

              <div className="absolute h-[72%] w-[72%] rounded-full bg-blue-600/20 blur-[65px]" />

              <div className="relative flex h-[62%] w-[62%] items-center justify-center rounded-full border border-blue-300/40 bg-gradient-to-br from-blue-500/25 via-[#0b2c59] to-[#061327] shadow-[0_0_100px_rgba(30,110,255,0.3)] backdrop-blur-xl">
                <div className="absolute inset-4 rounded-full border border-cyan-300/20" />
                <Code2 size={105} strokeWidth={1} className="text-cyan-200" />
                <div className="absolute -right-3 top-12 rounded-xl border border-blue-300/30 bg-[#0b1c35] p-3 text-blue-300 shadow-xl">
                  <Cpu size={25} />
                </div>
                <div className="absolute -bottom-3 left-5 rounded-xl border border-blue-300/30 bg-[#0b1c35] p-3 text-cyan-300 shadow-xl">
                  <Layers3 size={25} />
                </div>
              </div>

              <motion.div
                animate={reduceMotion ? {} : { rotate: -360 }}
                transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
                className="absolute inset-[5%] rounded-full"
              >
                <div className="absolute left-[14%] top-[12%] h-4 w-4 rounded-full bg-cyan-300 shadow-[0_0_25px_#22d3ee]" />
                <div className="absolute bottom-[13%] right-[10%] h-3 w-3 rounded-full bg-blue-400 shadow-[0_0_25px_#3b82f6]" />
              </motion.div>
            </motion.div>

            <div className="absolute left-0 top-10 hidden rounded-xl border border-blue-400/20 bg-[#0a1930]/90 p-4 shadow-xl backdrop-blur-lg md:block">
              <p className="text-xs text-slate-500">CREATIVE MODE</p>
              <p className="mt-1 font-mono text-sm text-cyan-300">
                {"<design />"}
              </p>
            </div>

            <div className="absolute bottom-12 right-0 hidden rounded-xl border border-blue-400/20 bg-[#0a1930]/90 p-4 shadow-xl backdrop-blur-lg md:block">
              <p className="text-xs text-slate-500">DEVELOPMENT</p>
              <p className="mt-1 font-mono text-sm text-blue-300">
                {"{ build: true }"}
              </p>
            </div>
          </div>
        </div>

        <a
          href="#about"
          aria-label="Scroll down"
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-slate-500 transition hover:text-blue-300"
        >
          <motion.div
            animate={reduceMotion ? {} : { y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          >
            <ArrowDown size={23} />
          </motion.div>
        </a>
      </section>

      {/* About */}
      <section id="about" className="relative z-10 scroll-mt-24 px-5 py-28 md:px-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={reveal}
          className="mx-auto max-w-7xl"
        >
          <h2 className="text-4xl font-black md:text-5xl">{t.aboutTitle}</h2>

          <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-7 md:p-10">
              <Sparkles className="mb-6 text-cyan-300" size={32} />
              <p className="max-w-3xl text-lg leading-9 text-slate-300">
                {t.aboutText}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1">
              {t.categories.map((category, i) => {
                const Icon = icons[i] ?? Sparkles;
                return (
                  <div
                    key={category}
                    className="flex items-center gap-4 rounded-2xl border border-blue-400/15 bg-blue-500/[0.06] p-5"
                  >
                    <Icon className="text-blue-300" size={27} />
                    <span className="text-sm font-semibold text-slate-300">
                      {category}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Skills */}
      <section id="skills" className="relative z-10 scroll-mt-24 px-5 py-28 md:px-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={reveal}
          className="mx-auto max-w-7xl"
        >
          <h2 className="text-4xl font-black md:text-5xl">{t.skillsTitle}</h2>
          <p className="mt-4 text-slate-400">{t.skillsText}</p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((skill, i) => (
              <motion.div
                key={skill.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                whileHover={reduceMotion ? {} : { y: -7 }}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-6 transition duration-300 hover:border-blue-400/40 hover:shadow-[0_10px_40px_rgba(37,99,235,0.15)]"
              >
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-blue-500/10 blur-3xl transition group-hover:bg-blue-500/20" />

                <div className="relative mb-7 flex items-center justify-between">
                  <div className="flex h-[76px] w-[76px] items-center justify-center rounded-2xl border border-white/10 bg-[#334155] p-4 shadow-inner">
                    <img
                      src={skill.icon}
                      alt={`${skill.name} logo`}
                      loading="lazy"
                      className={`h-full w-full object-contain transition duration-300 group-hover:scale-110 ${
                        "invert" in skill && skill.invert ? "brightness-0 invert" : ""
                      }`}
                    />
                  </div>

                  <span className="font-mono text-xs text-slate-600">
                    {skill.level}
                  </span>
                </div>

                <h3 className="relative text-lg font-bold text-slate-100 transition group-hover:text-blue-300">
                  {skill.name}
                </h3>

                <p className="relative mt-2 text-xs tracking-wider text-slate-500">
                  {skill.group}
                </p>

                <div className="relative mt-5 h-px w-full bg-white/10">
                  <div className="h-px w-0 bg-gradient-to-r from-blue-400 to-cyan-300 transition-all duration-500 group-hover:w-full" />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Projects */}
      <section id="projects" className="relative z-10 scroll-mt-24 px-5 py-28 md:px-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={reveal}
          className="mx-auto max-w-7xl"
        >
          <h2 className="text-4xl font-black md:text-5xl">{t.projectsTitle}</h2>
          <p className="mt-4 text-slate-400">{t.projectsText}</p>

          <div className="mt-10">
            {projectsLoading ? (
              <div className="rounded-3xl border border-white/10 bg-white/[0.035] px-6 py-20 text-center">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-blue-400/20 border-t-blue-400" />
                <p className="mt-5 text-slate-400">{t.loading}</p>
              </div>
            ) : projectsError ? (
              <div
                role="alert"
                className="rounded-3xl border border-red-500/20 bg-red-500/5 px-6 py-16 text-center"
              >
                <p className="text-red-400">{projectsError}</p>
              </div>
            ) : projects.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-blue-400/30 bg-gradient-to-br from-blue-500/[0.08] to-transparent px-6 py-20 text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10">
                  <Globe size={38} className="text-cyan-300" />
                </div>
                <h3 className="mt-7 text-2xl font-bold">{t.emptyTitle}</h3>
                <p className="mx-auto mt-3 max-w-lg leading-7 text-slate-400">
                  {t.emptyText}
                </p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((project, index) => {
                  const title =
                    project[`title_${lang}`] || project.title_en;

                  const description =
                    project[`description_${lang}`] ||
                    project.description_en ||
                    "";

                  const categoryLabel =
                    t.categoryLabels[project.category] ??
                    t.categoryLabels.other;

                  const projectLink =
                    project.external_url || project.file_url;

                  const cardContent = (
                    <>
                      <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-[#0b1930]">
                        {project.thumbnail_url ? (
                          <img
                            src={project.thumbnail_url}
                            alt={title}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            {project.file_type === "pdf" ? (
                              <FileText className="h-16 w-16 text-blue-300" />
                            ) : (
                              <Globe className="h-16 w-16 text-blue-300" />
                            )}
                          </div>
                        )}

                        <span className="absolute left-4 top-4 rounded-lg border border-blue-300/20 bg-[#081326]/90 px-3 py-1.5 text-xs font-medium text-cyan-300 backdrop-blur">
                          {categoryLabel}
                        </span>
                      </div>

                      <div className="p-6">
                        <h3 className="text-xl font-bold text-white transition group-hover:text-blue-300">
                          {title}
                        </h3>

                        {description && (
                          <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-400">
                            {description}
                          </p>
                        )}

                        {projectLink && (
                          <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-blue-300">
                            {t.openProject}
                            <ArrowRight size={16} />
                          </div>
                        )}
                      </div>
                    </>
                  );

                  return (
                    <motion.article
                      key={project.id}
                      initial={{ opacity: 0, y: 25 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.08 }}
                      whileHover={reduceMotion ? {} : { y: -7 }}
                      className="group overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] transition hover:border-blue-400/40 hover:shadow-[0_15px_45px_rgba(37,99,235,0.12)]"
                    >
                      {projectLink ? (
                        <a
                          href={projectLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${t.openProject}: ${title}`}
                        >
                          {cardContent}
                        </a>
                      ) : (
                        <div>{cardContent}</div>
                      )}
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      </section>

      {/* Contact */}
      <section id="contact" className="relative z-10 scroll-mt-24 px-5 py-28 md:px-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={reveal}
          className="mx-auto max-w-7xl rounded-3xl border border-blue-400/20 bg-gradient-to-br from-blue-600/15 via-[#0b1930] to-cyan-500/[0.06] p-8 text-center md:p-16"
        >
          <p className="mb-4 font-mono text-sm text-cyan-300">Get in Touch</p>
          <h2 className="text-3xl font-black md:text-5xl">{t.contactTitle}</h2>
          <p className="mx-auto mt-6 max-w-xl leading-8 text-slate-400">
            {t.contactText}
          </p>
          <a
            href="mailto:tadevos517@gmail.com"
            className="mt-9 inline-flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-4 font-bold shadow-xl shadow-blue-600/20 transition hover:-translate-y-1 hover:bg-blue-500"
          >
            <Mail size={19} />
            {t.write}
            <ArrowRight size={18} />
          </a>
          <div className="mt-8 flex flex-wrap justify-center gap-x-7 gap-y-3 text-sm text-slate-400">
            <a href="tel:033313269" className="hover:text-blue-300">
              033 313 269
            </a>
            <a href="tel:095677123" className="hover:text-blue-300">
              095 677 123
            </a>
            <a href="mailto:tadevos517@gmail.com" className="hover:text-blue-300">
              tadevos517@gmail.com
            </a>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 px-5 py-8 md:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
          <a href="#home" className="font-bold tracking-wider">
            TADEVOS<span className="text-blue-400">.</span>
          </a>
          <p className="text-sm text-slate-500">
            © {currentYear ?? "2026"} Tadevos Tsaturyan. {t.footer}
          </p>
          <div className="flex gap-4">
            <a
              href="https://github.com/Tadevos-915"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="text-slate-400 hover:text-blue-300"
            >
              <Code2 size={19} />
            </a>
            <a
              href="https://www.linkedin.com/in/tadevos-tsaturyan-626340437/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="text-slate-400 hover:text-blue-300"
            >
              <Globe size={19} />
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
