'use client';

import { useState } from 'react';
import { Menu, X, ExternalLink } from 'lucide-react';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#06080D]/80 backdrop-blur-xl">
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8"
      >
        {/* Left: Apex Host Logo + Wordmark */}
        <a href="#" className="flex items-center gap-2.5 group">
          <img
            src="/logo.jpg"
            alt="Apex Host Logo"
            width={36}
            height={36}
            className="h-9 w-9 rounded-lg border border-white/10 object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span className="text-lg font-bold tracking-tight text-white">
            Apex <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Host</span>
          </span>
        </a>

        {/* Center Links */}
        <div className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex">
          <a href="#plans" className="transition-colors hover:text-emerald-400">
            Minecraft Plans
          </a>
          <a href="#services" className="flex items-center gap-1.5 transition-colors hover:text-emerald-400">
            <span>Services</span>
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
              VPS &amp; More Soon
            </span>
          </a>
          <a href="#hardware" className="transition-colors hover:text-emerald-400">
            Hardware
          </a>
          <a href="#why-apex" className="transition-colors hover:text-emerald-400">
            Why Apex Host
          </a>
          <a href="#faq" className="transition-colors hover:text-emerald-400">
            FAQ
          </a>
          <a href="/team" className="transition-colors hover:text-emerald-400">
            Team
          </a>
          <a
            href="https://status.apexhost.co.in"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-emerald-400"
          >
            Status
          </a>
        </div>

        {/* Right: Client Panel + Order on Discord */}
        <div className="hidden items-center gap-3 md:flex">
          <a
            href="https://panel.apexhost.co.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-950/70 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-white"
          >
            Client Panel
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </a>
          <a
            href="https://discord.gg/apexhost"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-emerald-glow transition-all hover:brightness-110"
          >
            Order on Discord
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-lg border border-white/10 p-2 text-slate-300 hover:text-white md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#090B10] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-slate-300">
            <a href="#plans" onClick={() => setMobileOpen(false)} className="py-1 hover:text-emerald-400">
              Minecraft Plans
            </a>
            <a href="#services" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 py-1 hover:text-emerald-400">
              <span>Services</span>
              <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                VPS &amp; More Soon
              </span>
            </a>
            <a href="#hardware" onClick={() => setMobileOpen(false)} className="py-1 hover:text-emerald-400">
              Hardware
            </a>
            <a href="#why-apex" onClick={() => setMobileOpen(false)} className="py-1 hover:text-emerald-400">
              Why Apex Host
            </a>
            <a href="#faq" onClick={() => setMobileOpen(false)} className="py-1 hover:text-emerald-400">
              FAQ
            </a>
            <a href="/team" onClick={() => setMobileOpen(false)} className="py-1 hover:text-emerald-400">
              Team
            </a>
            <a
              href="https://status.apexhost.co.in"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="py-1 hover:text-emerald-400"
            >
              Status
            </a>
            <div className="mt-2 flex flex-col gap-2 border-t border-white/10 pt-3">
              <a
                href="https://panel.apexhost.co.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-slate-950/70 px-4 py-2.5 text-xs font-semibold text-slate-200"
              >
                <span>Client Panel</span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </a>
              <a
                href="https://discord.gg/apexhost"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2.5 text-xs font-bold text-slate-950"
              >
                Order on Discord
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
