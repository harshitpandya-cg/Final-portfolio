import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Terminal, ArrowRight } from 'lucide-react';

const archNodes = [
  {
    id: 'client',
    label: 'CLIENT',
    tech: 'React / Vite',
    desc: 'Component-driven UI with client-side routing and responsive state.',
  },
  {
    id: 'api',
    label: 'API',
    tech: 'REST APIs',
    desc: 'Structured HTTP endpoints with JSON contracts and validation.',
  },
  {
    id: 'server',
    label: 'SERVER',
    tech: 'Node.js / Express',
    desc: 'Middleware pipeline, auth guards, and business logic execution.',
  },
  {
    id: 'database',
    label: 'DATABASE',
    tech: 'MongoDB / PostgreSQL',
    desc: 'Indexed persistence layer for structured and document data.',
  },
];

const DeveloperSystemsConsole = ({ selectedSkillName = 'React', activeCategoryTitle = 'Frontend Engineering' }) => {
  const prefersReduced = useReducedMotion();
  const [activeNodeId, setActiveNodeId] = useState('client');

  const activeNode = archNodes.find((n) => n.id === activeNodeId) || archNodes[0];

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
      className="mt-5 rounded-2xl border border-[var(--ink-border,rgba(138,136,128,0.18))] bg-[var(--ink-surface,#12120E)]/80 overflow-hidden"
    >
      {/* Console Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--ink-border,rgba(138,136,128,0.14))] bg-[var(--ink-bg,#0B0B08)]/60">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted,#8A8880)]">
          <Terminal size={12} className="text-[var(--coral,#F0552D)]" />
          <span>DEVELOPER SYSTEMS CONSOLE</span>
        </div>
        <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ink-muted,#8A8880)]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          READY
        </span>
      </div>

      {/* Two-Column Body: Code Editor (Left) + Architecture Flow (Right) */}
      <div className="grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-[var(--ink-border,rgba(138,136,128,0.14))]">
        {/* Left: Compact Code Editor */}
        <div className="sm:col-span-6 p-4 font-mono text-[11px] leading-relaxed bg-[var(--ink-bg,#0B0B08)]/40">
          <div className="text-[9px] uppercase tracking-[0.16em] text-[var(--ink-muted,#8A8880)] mb-2">
            stack.config.ts
          </div>
          <pre className="overflow-x-auto text-[var(--ink-text,#E6E4DE)]/90">
            <code>
              <span className="text-[var(--coral,#F0552D)]">const</span>{' '}
              <span className="text-[var(--ink-text,#E6E4DE)]">node</span> = {'{\n'}
              {'  '}skill: <span className="text-emerald-400">&apos;{selectedSkillName}&apos;</span>,{'\n'}
              {'  '}layer: <span className="text-emerald-400">&apos;{activeCategoryTitle}&apos;</span>,{'\n'}
              {'  '}status: <span className="text-emerald-400">&apos;OPTIMAL&apos;</span>,{'\n'}
              {'}'};
              <span
                className={`inline-block w-1.5 h-3.5 ml-1 align-middle bg-[var(--coral,#F0552D)] ${
                  prefersReduced ? '' : 'animate-pulse'
                }`}
              />
            </code>
          </pre>
        </div>

        {/* Right: Interactive System Architecture */}
        <div className="sm:col-span-6 p-4 flex flex-col justify-between gap-3">
          <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ink-muted,#8A8880)]">
            SYSTEM ARCHITECTURE
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {archNodes.map((node, idx) => {
              const isSelected = node.id === activeNode.id;
              return (
                <React.Fragment key={node.id}>
                  <button
                    type="button"
                    onClick={() => setActiveNodeId(node.id)}
                    className={`px-2 py-1.5 rounded-lg border font-mono text-[9px] uppercase tracking-[0.12em] transition-colors duration-200 cursor-pointer ${
                      isSelected
                        ? 'border-[var(--coral,#F0552D)] bg-[var(--coral,#F0552D)]/15 text-[var(--ink-text,#E6E4DE)]'
                        : 'border-[var(--ink-border,rgba(138,136,128,0.2))] bg-[var(--ink-bg,#0B0B08)]/60 text-[var(--ink-muted,#8A8880)] hover:text-[var(--ink-text,#E6E4DE)]'
                    }`}
                  >
                    {node.label}
                  </button>
                  {idx < archNodes.length - 1 && (
                    <ArrowRight size={10} className="text-[var(--ink-muted,#8A8880)]/60 shrink-0" />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="font-mono text-[10px] text-[var(--ink-muted,#8A8880)] leading-relaxed border-t border-[var(--ink-border,rgba(138,136,128,0.12))] pt-2">
            <span className="text-[var(--ink-text,#E6E4DE)] font-semibold">{activeNode.tech}:</span>{' '}
            {activeNode.desc}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default React.memo(DeveloperSystemsConsole);
