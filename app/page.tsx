import {
  Cpu,
  HardDrive,
  Shield,
  Zap,
  Globe,
  Sliders,
  ArrowDown,
  Lock,
  Server,
  Bot,
  LayoutGrid,
  Gamepad2,
  CheckCircle2,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { PricingSection } from '@/components/PricingSection';
import { FaqAccordion } from '@/components/FaqAccordion';
import { MINECRAFT_PLANS, FAQ_ITEMS } from '@/lib/plans';

function getJsonLd() {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://www.apexhost.co.in/#organization',
        name: 'Apex Host',
        alternateName: ['ApexHost', 'apexhost.co.in'],
        url: 'https://www.apexhost.co.in',
        description:
          'Apex Host provides ultra-low ping Minecraft server hosting in India and Asia powered by Intel Core i7 processors, NVMe SSDs, Layer 4/7 DDoS protection, and instant INR/UPI billing.',
        areaServed: ['IN', 'SG', 'Global'],
        sameAs: ['https://discord.gg/apexhost'],
      },
      {
        '@type': 'WebSite',
        '@id': 'https://www.apexhost.co.in/#website',
        name: 'Apex Host',
        url: 'https://www.apexhost.co.in',
        publisher: {
          '@id': 'https://www.apexhost.co.in/#organization',
        },
      },
      {
        '@type': 'Product',
        name: 'Apex Host Minecraft Server Hosting',
        description:
          'High-performance Java & Bedrock Minecraft server hosting in India powered by Intel Core i7 processors, NVMe SSDs, and Always-On DDoS protection.',
        brand: {
          '@type': 'Brand',
          name: 'Apex Host',
        },
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'INR',
          lowPrice: '199',
          highPrice: '799',
          offerCount: MINECRAFT_PLANS.length,
          availability: 'https://schema.org/InStock',
          offers: MINECRAFT_PLANS.map((plan) => ({
            '@type': 'Offer',
            name: plan.name,
            price: String(plan.priceInr),
            priceCurrency: 'INR',
            availability: 'https://schema.org/InStock',
            description: `${plan.ram}, ${plan.cpu}, ${plan.storage}, ${plan.ddos}`,
            url: 'https://www.apexhost.co.in/#plans',
          })),
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };

  return JSON.stringify(graph).replace(/</g, '\\u003c');
}

export default function HomePage() {
  const jsonLd = getJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />

      {/* Ambient Radial Mesh Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[130px]" />
        <div className="absolute top-1/3 right-0 h-[420px] w-[420px] rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>

      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>99.99% Uptime SLA • Intel® Core™ i7 High-Frequency Nodes</span>
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1]">
                Apex Host: Ultra-Low Ping{' '}
                <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  Minecraft Hosting
                </span>{' '}
                Built for Zero-Lag Gameplay.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Launch high-TPS Java &amp; Bedrock servers in minutes. Powered by Intel® Core™ i7 processors, NVMe SSDs, enterprise DDoS protection, and instant INR/UPI billing.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#plans"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-emerald-glow transition-all hover:brightness-110"
                >
                  <span>Explore Minecraft Plans</span>
                  <ArrowDown className="h-4 w-4" />
                </a>
                <a
                  href="https://discord.gg/apexhost"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/70 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-emerald-500/50 hover:bg-slate-900"
                >
                  Join Discord Server
                </a>
              </div>
            </div>

            {/* Interactive Telemetry Dashboard Card */}
            <div className="lg:col-span-5">
              <div className="glass-card rounded-2xl border border-emerald-500/30 p-5 shadow-emerald-glow">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="font-mono text-xs font-semibold text-slate-200">
                      node-in-01.apexhost.co.in
                    </span>
                  </div>
                  <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
                    ONLINE • 20.0 TPS
                  </span>
                </div>

                {/* Simulated Live Console */}
                <div className="mt-4 rounded-xl border border-white/10 bg-[#06080D] p-4 font-mono text-xs leading-relaxed text-slate-300">
                  <p className="text-slate-500">[19:42:08] [Server thread/INFO]: Starting minecraft server version 1.21.4</p>
                  <p className="text-slate-400">[19:42:09] [Server thread/INFO]: Loading Purpur/Paper high-TPS optimizations...</p>
                  <p className="text-cyan-300">[19:42:09] [Geyser-Spigot/INFO]: Cross-Play Bedrock bridge initialized</p>
                  <p className="mt-1 font-semibold text-emerald-400">
                    [Server thread/INFO]: Done (1.38s)! TPS: 20.0 *20.0 *20.0
                  </p>
                </div>

                {/* Live Metric Pills */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2">
                    <Cpu className="h-4 w-4 text-emerald-400" />
                    <span className="font-mono text-xs text-slate-200">Intel® Core™ i7</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2">
                    <HardDrive className="h-4 w-4 text-cyan-400" />
                    <span className="font-mono text-xs text-slate-200">NVMe SSD</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2">
                    <Zap className="h-4 w-4 text-emerald-400" />
                    <span className="font-mono text-xs text-slate-200">Best Ping</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2">
                    <Shield className="h-4 w-4 text-cyan-400" />
                    <span className="font-mono text-xs text-slate-200">99.99% Uptime</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Platform Services Bento Grid (Live vs. Coming Soon) */}
        <section id="services" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Platform Services
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Built for Gaming &amp; Cloud Workloads
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Minecraft Server Hosting is live and ready for instant deployment. Additional cloud services are launching soon.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {/* LIVE: Minecraft Server Hosting */}
            <article className="glass-card relative flex flex-col justify-between rounded-2xl border-emerald-500/50 p-6 shadow-emerald-glow md:col-span-2 lg:col-span-1">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                    <Gamepad2 className="h-5 w-5" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Live
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">Minecraft Server Hosting</h3>
                <p className="mt-2 text-sm text-slate-300">
                  Java Edition, Bedrock Edition, GeyserMC Crossplay, Modpacks, and Plugins with 1-click installer.
                </p>
              </div>
              <a
                href="#plans"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-400 transition-colors hover:text-emerald-300"
              >
                <span>View Plans</span>
                <ArrowDown className="h-4 w-4" />
              </a>
            </article>

            {/* COMING SOON: Cloud VPS Hosting */}
            <article className="glass-card flex flex-col justify-between rounded-2xl border-white/10 p-6 opacity-80">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/80 text-slate-400">
                    <Server className="h-5 w-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <Lock className="h-3 w-3" />
                    Coming Soon
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-200">Cloud VPS Hosting</h3>
                <p className="mt-2 text-sm text-slate-400">
                  KVM NVMe Cloud VPS with dedicated vCPU cores, full root access, and India/Singapore routing.
                </p>
              </div>
              <button
                type="button"
                disabled
                className="mt-6 w-fit cursor-not-allowed rounded-lg border border-white/10 bg-slate-900/60 px-3.5 py-1.5 text-xs font-semibold text-slate-500"
              >
                Coming Soon
              </button>
            </article>

            {/* COMING SOON: Discord Bot Hosting */}
            <article className="glass-card flex flex-col justify-between rounded-2xl border-white/10 p-6 opacity-80">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/80 text-slate-400">
                    <Bot className="h-5 w-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <Lock className="h-3 w-3" />
                    Coming Soon
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-200">Discord Bot Hosting</h3>
                <p className="mt-2 text-sm text-slate-400">
                  24/7 Node.js &amp; Python runtime with auto-restart, Git deployment, and persistent storage.
                </p>
              </div>
              <button
                type="button"
                disabled
                className="mt-6 w-fit cursor-not-allowed rounded-lg border border-white/10 bg-slate-900/60 px-3.5 py-1.5 text-xs font-semibold text-slate-500"
              >
                Coming Soon
              </button>
            </article>

            {/* COMING SOON: Web Hosting */}
            <article className="glass-card flex flex-col justify-between rounded-2xl border-white/10 p-6 opacity-80">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/80 text-slate-400">
                    <LayoutGrid className="h-5 w-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <Lock className="h-3 w-3" />
                    Coming Soon
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-200">Web Hosting</h3>
                <p className="mt-2 text-sm text-slate-400">
                  High-speed cPanel NVMe hosting with free SSL, daily backups, and one-click app installers.
                </p>
              </div>
              <button
                type="button"
                disabled
                className="mt-6 w-fit cursor-not-allowed rounded-lg border border-white/10 bg-slate-900/60 px-3.5 py-1.5 text-xs font-semibold text-slate-500"
              >
                Coming Soon
              </button>
            </article>

            {/* COMING SOON: Dedicated Game Servers */}
            <article className="glass-card flex flex-col justify-between rounded-2xl border-white/10 p-6 opacity-80 md:col-span-2 lg:col-span-2">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/80 text-slate-400">
                    <Cpu className="h-5 w-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <Lock className="h-3 w-3" />
                    Coming Soon
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-200">Dedicated Game Servers</h3>
                <p className="mt-2 max-w-xl text-sm text-slate-400">
                  Bare-metal dedicated game nodes for large SMP networks, Rust, Ark, and custom community clusters.
                </p>
              </div>
              <button
                type="button"
                disabled
                className="mt-6 w-fit cursor-not-allowed rounded-lg border border-white/10 bg-slate-900/60 px-3.5 py-1.5 text-xs font-semibold text-slate-500"
              >
                Coming Soon
              </button>
            </article>
          </div>
        </section>

        {/* Minecraft Hosting Pricing Section (INR ₹) */}
        <PricingSection />

        {/* Why Choose Apex Host (Bento Feature Grid) */}
        <section id="hardware" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div id="why-apex" className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Enterprise Infrastructure
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Why Choose Apex Host?
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Engineered from the ground up for Indian and Asian Minecraft communities.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <article className="glass-card glass-card-hover rounded-2xl p-6">
              <Cpu className="h-7 w-7 text-emerald-400" />
              <h3 className="mt-4 text-base font-bold text-white">Intel® Core™ i7 Performance</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                High single-thread clock speeds keep your server locked at a smooth 20.0 TPS even with heavy redstone and plugins.
              </p>
            </article>

            <article className="glass-card glass-card-hover rounded-2xl p-6">
              <Globe className="h-7 w-7 text-cyan-400" />
              <h3 className="mt-4 text-base font-bold text-white">Optimized Low-Ping Routing</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Strategic India &amp; Singapore network peering delivers ultra-low latency for players across South Asia.
              </p>
            </article>

            <article className="glass-card glass-card-hover rounded-2xl p-6">
              <Shield className="h-7 w-7 text-emerald-400" />
              <h3 className="mt-4 text-base font-bold text-white">Always-On Layer 4/7 DDoS Protection</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Automated volumetric and application-layer mitigation keeps your SMP online 24/7 without packet loss.
              </p>
            </article>

            <article className="glass-card glass-card-hover rounded-2xl p-6">
              <Sliders className="h-7 w-7 text-cyan-400" />
              <h3 className="mt-4 text-base font-bold text-white">Modern Control Panel</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                1-click installer for Paper, Purpur, Forge, Fabric, Velocity, and BungeeCord with live console &amp; SFTP.
              </p>
            </article>

            <article className="glass-card glass-card-hover rounded-2xl p-6">
              <CheckCircle2 className="h-7 w-7 text-emerald-400" />
              <h3 className="mt-4 text-base font-bold text-white">Free World Migration &amp; GeyserMC</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Moving from another host? Our team migrates your world and configures Java + Bedrock cross-play for free.
              </p>
            </article>

            <article className="glass-card glass-card-hover rounded-2xl p-6">
              <Zap className="h-7 w-7 text-cyan-400" />
              <h3 className="mt-4 text-base font-bold text-white">99.99% Uptime Guarantee</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Enterprise NVMe SSD arrays, redundant power, and proactive node monitoring backed by our 24-hour refund policy.
              </p>
            </article>
          </div>
        </section>

        {/* Interactive FAQ Section */}
        <FaqAccordion />
      </main>

      {/* 4-Column Footer */}
      <footer className="border-t border-white/10 bg-[#090B10]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            {/* Col 1: Brand & Live Status */}
            <div>
              <p className="text-lg font-bold text-white">
                Apex <span className="text-emerald-400">Host</span>
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                High-performance Minecraft server hosting in India &amp; Asia with instant INR/UPI billing.
              </p>
              <a
                href="https://status.apexhost.co.in"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 transition-colors hover:border-emerald-400/60 hover:bg-emerald-500/20"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Minecraft Nodes Operational
              </a>
            </div>

            {/* Col 2: Services */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Services</h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-400">
                <li>
                  <a href="#plans" className="hover:text-emerald-400">
                    Minecraft Hosting (Live)
                  </a>
                </li>
                <li>
                  <a href="#services" className="hover:text-slate-200">
                    Cloud VPS Hosting <span className="text-cyan-400">(Soon)</span>
                  </a>
                </li>
                <li>
                  <a href="#services" className="hover:text-slate-200">
                    Web Hosting <span className="text-cyan-400">(Soon)</span>
                  </a>
                </li>
                <li>
                  <a href="#services" className="hover:text-slate-200">
                    Discord Bot Hosting <span className="text-cyan-400">(Soon)</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Support */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Support</h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-400">
                <li>
                  <a
                    href="https://discord.gg/apexhost"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-emerald-400"
                  >
                    Discord Ticket Support
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-emerald-400">
                    Knowledgebase &amp; FAQ
                  </a>
                </li>
                <li>
                  <a href="/llms.txt" className="hover:text-emerald-400">
                    llms.txt (AI Spec)
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Legal */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Legal</h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-400">
                <li>
                  <a href="#faq" className="hover:text-emerald-400">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-emerald-400">
                    Privacy Policy (DPDP Compliant)
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-emerald-400">
                    Acceptable Use Policy
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-emerald-400">
                    24-Hour Refund Policy
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-slate-500">
            © 2026 Apex Host (apexhost.co.in). All rights reserved.
          </div>
        </div>
      </footer>
    </>
  );
}
