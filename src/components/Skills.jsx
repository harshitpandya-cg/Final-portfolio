import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion, useInView } from 'framer-motion';
import { FaHtml5, FaCss3Alt, FaNodeJs, FaGitAlt, FaGithub, FaTerminal, FaJava, FaDatabase } from 'react-icons/fa';
import {
  SiReact,
  SiTailwindcss,
  SiJavascript,
  SiFigma,
  SiExpress,
  SiMongodb,
  SiPostgresql,
  SiTypescript,
  SiVite,
  SiPostman,
  SiC,
  SiCplusplus,
  SiPython,
  SiNetlify,
  SiVercel,
  SiDocker,
  SiFirebase,
  SiRedis,
} from 'react-icons/si';
import { Code2, Server, Wrench, Cpu, Sparkles } from 'lucide-react';
import SaturnCanvas from './SaturnCanvas';
import DeveloperSystemsConsole from './DeveloperSystemsConsole';
import SkillsLogoLoop from './SkillsLogoLoop';

// ── Existing 27 skills partitioned into 4 approved categories ──
const categories = [
  {
    id: 'frontend',
    index: '01',
    title: 'Frontend Engineering',
    tag: 'CLIENT-SIDE // UI',
    icon: Code2,
    operations: [
      'Component Architecture & State',
      'Responsive Layout & Grid Systems',
      'Client-Side Performance & Bundle',
      'Accessible Interactive UI',
    ],
    skills: [
      { name: 'HTML5', icon: <FaHtml5 size={18} className="text-[#E34F26]" /> },
      { name: 'CSS3', icon: <FaCss3Alt size={18} className="text-[#1572B6]" /> },
      { name: 'JavaScript', icon: <SiJavascript size={18} className="text-[#F7DF1E]" /> },
      { name: 'React', icon: <SiReact size={18} className="text-[#61DAFB]" /> },
      { name: 'Tailwind CSS', icon: <SiTailwindcss size={18} className="text-[#06B6D4]" /> },
      { name: 'TypeScript', icon: <SiTypescript size={18} className="text-[#3178C6]" /> },
      { name: 'Vite', icon: <SiVite size={18} className="text-[#646CFF]" /> },
    ],
  },
  {
    id: 'backend',
    index: '02',
    title: 'Backend & Systems',
    tag: 'SERVER-SIDE // DB',
    icon: Server,
    operations: [
      'RESTful API Design & Routing',
      'Database Schema & Indexing',
      'In-Memory Caching & Sessions',
      'Authentication & Cloud Services',
    ],
    skills: [
      { name: 'Node.js', icon: <FaNodeJs size={18} className="text-[#339933]" /> },
      { name: 'Express', icon: <SiExpress size={18} className="text-[var(--ink-text)]" /> },
      { name: 'MongoDB', icon: <SiMongodb size={18} className="text-[#47A248]" /> },
      { name: 'PostgreSQL', icon: <SiPostgresql size={18} className="text-[#4169E1]" /> },
      { name: 'Redis', icon: <SiRedis size={18} className="text-[#DC382D]" /> },
      { name: 'Firebase', icon: <SiFirebase size={18} className="text-[#FFCA28]" /> },
      { name: 'NoSQL', icon: <FaDatabase size={18} className="text-[#E97627]" /> },
      { name: 'REST APIs', icon: <FaTerminal size={18} className="text-[var(--coral,#F0552D)]" /> },
    ],
  },
  {
    id: 'tools',
    index: '03',
    title: 'Tools & DevOps',
    tag: 'WORKFLOW // DEPLOY',
    icon: Wrench,
    operations: [
      'Version Control & Branching',
      'Containerized Runtime Builds',
      'API Contract & Endpoint Testing',
      'Edge & Cloud Deployment Pipelines',
    ],
    skills: [
      { name: 'Git', icon: <FaGitAlt size={18} className="text-[#F05032]" /> },
      { name: 'GitHub', icon: <FaGithub size={18} className="text-[var(--ink-text)]" /> },
      { name: 'Figma', icon: <SiFigma size={18} className="text-[#F24E1E]" /> },
      { name: 'Postman', icon: <SiPostman size={18} className="text-[#FF6C37]" /> },
      { name: 'Docker', icon: <SiDocker size={18} className="text-[#2496ED]" /> },
      { name: 'Vercel', icon: <SiVercel size={18} className="text-[var(--ink-text)]" /> },
      { name: 'Netlify', icon: <SiNetlify size={18} className="text-[#00C7B7]" /> },
    ],
  },
  {
    id: 'languages',
    index: '04',
    title: 'Languages & Core',
    tag: 'COMPUTING // SYNTAX',
    icon: Cpu,
    operations: [
      'Object-Oriented Systems Design',
      'Algorithms & Data Structures',
      'Memory & Pointer Mechanics',
      'Scripting & Automation',
    ],
    skills: [
      { name: 'Java', icon: <FaJava size={18} className="text-[#007396]" /> },
      { name: 'Python', icon: <SiPython size={18} className="text-[#3776AB]" /> },
      { name: 'C++', icon: <SiCplusplus size={18} className="text-[#00599C]" /> },
      { name: 'C', icon: <SiC size={18} className="text-[#A8B9CC]" /> },
      { name: 'JavaScript', icon: <SiJavascript size={18} className="text-[#F7DF1E]" /> },
    ],
  },
];

const totalNodes = categories.reduce((acc, c) => acc + c.skills.length, 0);

const Skills = () => {
  const prefersReduced = useReducedMotion();
  const orbitContainerRef = useRef(null);
  const nodeRefs = useRef([]);
  const isOrbitInView = useInView(orbitContainerRef, { amount: 0.1 });
  const [activeCategoryId, setActiveCategoryId] = useState(categories[0].id);
  const [selectedSkillName, setSelectedSkillName] = useState(categories[0].skills[3].name); // React

  const activeCategory = categories.find((c) => c.id === activeCategoryId) || categories[0];

  useEffect(() => {
    const skills = activeCategory.skills;
    const count = skills.length;
    const rx = 128;
    const ry = 48;
    const tilt = -0.218; // ~ -12.5 deg
    const cosTilt = Math.cos(tilt);
    const sinTilt = Math.sin(tilt);
    const speed = 0.00038; // rad per ms

    const updateNodes = (elapsedMs) => {
      for (let i = 0; i < count; i++) {
        const el = nodeRefs.current[i];
        if (!el) continue;
        const baseAngle = (i / count) * Math.PI * 2 - Math.PI / 2;
        const theta = baseAngle + elapsedMs * speed;
        const x = Math.cos(theta) * rx;
        const y = Math.sin(theta) * ry;

        const tx = x * cosTilt - y * sinTilt;
        const ty = x * sinTilt + y * cosTilt;

        // depth in [-1, 1]: > 0 is front of sphere, <= 0 is behind sphere
        const depth = Math.sin(theta);
        const norm = (depth + 1) * 0.5; // 0 (back) -> 1 (front)
        const scale = 0.78 + norm * 0.34;
        const opacity = 0.42 + norm * 0.58;

        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = depth > 0 ? '20' : '5';
      }
    };

    // Position immediately
    updateNodes(0);

    if (prefersReduced || !isOrbitInView) return undefined;

    let rafId = null;
    const start = performance.now();

    const tick = (now) => {
      updateNodes(now - start);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [activeCategory, prefersReduced, isOrbitInView]);
  const selectedSkill =
    activeCategory.skills.find((s) => s.name === selectedSkillName) || activeCategory.skills[0];

  const handleCategoryChange = (cat) => {
    setActiveCategoryId(cat.id);
    setSelectedSkillName(cat.skills[0].name);
  };

  return (
    <section
      id="skills"
      className="skills-section relative w-full bg-[var(--ink-bg,#0B0B08)] text-[var(--ink-text,#E6E4DE)] pt-10 sm:pt-14 pb-4 sm:pb-6 px-5 sm:px-8 md:px-12 lg:px-16 transition-colors duration-300"
    >
      <div className="max-w-[1320px] mx-auto">
        {/* Section Header */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10"
        >
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-2 h-2 rounded-full bg-[var(--coral,#F0552D)]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--ink-muted,#8A8880)]">
                04 // TECHNICAL PROFICIENCY
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[var(--ink-text,#E6E4DE)]">
              Languages &amp; Engineering Stack
            </h2>
          </div>

          {/* Top Telemetry Status Bar */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted,#8A8880)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              SYSTEM: ONLINE
            </span>
            <span>•</span>
            <span>INTERACTIVE NODES: {totalNodes}</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">TELEMETRY LOAD: STABLE</span>
          </div>
        </motion.div>

        {/* Top: Horizontal Category Navbar (above both panels) */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6 overflow-x-auto pb-1"
        >
          <div className="inline-flex md:grid md:grid-cols-4 gap-2.5 min-w-max md:min-w-0 w-full rounded-2xl border border-[var(--ink-border,rgba(138,136,128,0.18))] bg-[var(--ink-surface,#12120E)]/80 p-2">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = cat.id === activeCategory.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl border font-mono transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'border-[var(--ink-text,#E6E4DE)]/70 bg-[var(--ink-bg,#0B0B08)] text-[var(--ink-text,#E6E4DE)]'
                      : 'border-transparent bg-transparent text-[var(--ink-muted,#8A8880)] hover:bg-[var(--ink-bg,#0B0B08)]/50 hover:text-[var(--ink-text,#E6E4DE)]'
                  }`}
                >
                  <Icon size={15} className={isActive ? 'text-[var(--coral,#F0552D)]' : ''} />
                  <span className="text-[11px] uppercase tracking-[0.12em]">{cat.title}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Main Two-Column Telemetry Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT COLUMN: Skill Grid */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col"
          >
            {/* 2-Column Skill Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 content-start">
              {activeCategory.skills.map((skill) => {
                const isSelected = skill.name === selectedSkill.name;
                return (
                  <button
                    key={`${activeCategory.id}-${skill.name}`}
                    type="button"
                    onClick={() => setSelectedSkillName(skill.name)}
                    aria-pressed={isSelected}
                    className={`relative flex items-center gap-3.5 px-4 py-3.5 rounded-xl border text-left transition-[transform,border-color,background-color] duration-200 ease-out cursor-pointer ${
                      isSelected
                        ? 'border-[var(--ink-text,#E6E4DE)]/70 bg-[var(--ink-surface,#12120E)] text-[var(--ink-text,#E6E4DE)] shadow-[inset_3px_0_0_var(--coral,#F0552D)]'
                        : 'border-[var(--ink-border,rgba(138,136,128,0.16))] bg-[var(--ink-surface,#12120E)]/45 text-[var(--ink-text,#E6E4DE)] hover:-translate-y-0.5 hover:border-[var(--coral,#F0552D)]/60 hover:bg-[var(--ink-surface,#12120E)]/80'
                    }`}
                  >
                    <span className="shrink-0 flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--ink-bg,#0B0B08)] border border-[var(--ink-border,rgba(138,136,128,0.16))]">
                      {skill.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-sm sm:text-base font-semibold uppercase tracking-[0.08em] truncate">
                        {skill.name}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Developer Systems Console filling the space below skill cards */}
            <DeveloperSystemsConsole
              selectedSkillName={selectedSkill.name}
              activeCategoryTitle={activeCategory.title}
            />
          </motion.div>

          {/* RIGHT COLUMN: System Telemetry Hub Card */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 rounded-2xl border border-[var(--ink-border,rgba(138,136,128,0.18))] bg-[var(--ink-surface,#12120E)]/75 p-6 sm:p-8 flex flex-col justify-between overflow-hidden relative"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(138,136,128,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(138,136,128,0.05) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center flex-1">
              {/* Orbital Ring Diagram with Continuous 3D Black Sphere */}
              <div className="md:col-span-6 flex items-center justify-center py-4">
                <div
                  ref={orbitContainerRef}
                  className="group/sphere relative w-[280px] h-[260px] sm:w-[310px] sm:h-[290px] flex items-center justify-center transition-transform duration-300 ease-out hover:scale-[1.03]"
                >
                  {/* Continuous 3D Black Sphere */}
                  <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center opacity-90">
                    <SaturnCanvas />
                  </div>

                  {/* 3 Concentric Clean Elliptical Orbits (inclined left) */}
                  <div className="pointer-events-none absolute w-[216px] h-[78px] rounded-[50%] -rotate-[12.5deg] border border-[var(--ink-border,rgba(138,136,128,0.22))]" />
                  <div className="pointer-events-none absolute w-[256px] h-[96px] rounded-[50%] -rotate-[12.5deg] border border-[#F0552D]/60 shadow-[0_0_16px_rgba(240,85,45,0.2)]" />
                  <div className="pointer-events-none absolute w-[296px] h-[114px] rounded-[50%] -rotate-[12.5deg] border border-[var(--ink-border,rgba(138,136,128,0.18))]" />

                  {/* Continuously Orbiting Skill Nodes (3D front-to-back) */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    {activeCategory.skills.map((skill, idx) => {
                      const isNodeActive = skill.name === selectedSkill.name;

                      return (
                        <button
                          key={`orbit-${activeCategory.id}-${skill.name}`}
                          ref={(el) => {
                            nodeRefs.current[idx] = el;
                          }}
                          type="button"
                          onClick={() => setSelectedSkillName(skill.name)}
                          title={skill.name}
                          className={`absolute w-10 h-10 rounded-full flex items-center justify-center border transition-[border-color,box-shadow] duration-200 ease-out cursor-pointer will-change-transform ${
                            isNodeActive
                              ? 'bg-[var(--ink-bg,#0B0B08)] border-[var(--coral,#F0552D)] shadow-[0_0_16px_rgba(240,85,45,0.4)]'
                              : 'bg-[var(--ink-bg,#0B0B08)]/95 border-[var(--ink-border,rgba(138,136,128,0.32))] hover:border-[var(--coral,#F0552D)]/80'
                          }`}
                        >
                          <span>{skill.icon}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Center Glowing Core Node with Selected Skill Inside */}
                  <div className="relative z-10 w-28 h-28 rounded-full bg-[var(--ink-bg,#0B0B08)]/85 border border-[var(--ink-text,#E6E4DE)]/70 shadow-[0_0_28px_rgba(230,228,222,0.12)] flex flex-col items-center justify-center p-2 text-center transition-[transform,border-color,box-shadow] duration-300 ease-out group-hover/sphere:scale-105 group-hover/sphere:border-[var(--coral,#F0552D)]/80 group-hover/sphere:shadow-[0_0_32px_rgba(240,85,45,0.22)]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`core-${activeCategory.id}-${selectedSkill.name}`}
                        initial={prefersReduced ? false : { opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={prefersReduced ? undefined : { opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                        className="flex flex-col items-center justify-center gap-1.5"
                      >
                        <span>{selectedSkill.icon}</span>
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-text,#E6E4DE)] leading-tight">
                          {selectedSkill.name}
                        </span>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Right Telemetry Details */}
              <div className="md:col-span-6 flex flex-col justify-between gap-5">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--ink-muted,#8A8880)] mb-1">
                    SYSTEM TELEMETRY HUB
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.h3
                      key={`title-${activeCategory.id}-${selectedSkill.name}`}
                      initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="font-serif text-2xl sm:text-3xl text-[var(--ink-text,#E6E4DE)] tracking-tight"
                    >
                      {selectedSkill.name}
                    </motion.h3>
                  </AnimatePresence>
                </div>

                {/* Sub-System Operations */}
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted,#8A8880)] mb-2.5">
                    SUB-SYSTEM OPERATIONS
                  </div>
                  <div className="space-y-2">
                    {activeCategory.operations.map((op) => (
                      <div
                        key={op}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-[var(--ink-border,rgba(138,136,128,0.16))] bg-[var(--ink-bg,#0B0B08)]/75 font-mono text-[11px] text-[var(--ink-text,#E6E4DE)]"
                      >
                        <Sparkles size={12} className="text-[var(--coral,#F0552D)] shrink-0" />
                        <span className="truncate">{op}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Terminal Feedback */}
                <div className="rounded-xl border border-[var(--ink-border,rgba(138,136,128,0.18))] bg-[var(--ink-bg,#0B0B08)]/90 p-3.5 font-mono text-[10px] leading-relaxed">
                  <div className="flex items-center justify-between text-[var(--ink-muted,#8A8880)] mb-2 pb-1.5 border-b border-[var(--ink-border,rgba(138,136,128,0.12))]">
                    <span className="uppercase tracking-[0.16em]">TERMINAL FEEDBACK</span>
                    <span className="inline-flex items-center gap-1.5 uppercase tracking-[0.14em]">
                      STATUS
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    </span>
                  </div>
                  <div className="space-y-1 text-[var(--ink-muted,#8A8880)]">
                    <div>&gt; Initializing {selectedSkill.name} runtime node...</div>
                    <div>&gt; Domain: {activeCategory.title}</div>
                    <div className="text-[var(--ink-text,#E6E4DE)]">
                      &gt; &gt; ENGINE STATUS: OPTIMAL
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Slim Scrolling Logo Strip at Bottom of Skills Section */}
        <SkillsLogoLoop categories={categories} />
      </div>
    </section>
  );
};

export default React.memo(Skills);
