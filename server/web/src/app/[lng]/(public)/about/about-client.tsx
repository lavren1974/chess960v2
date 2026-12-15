'use client';

import Link from "next/link";
import { PageHeading } from "@/components/ui/page-heading";
import { useTranslation } from "@/app/i18n/client";
import { Brain, Crown, Cpu, HardDrive, Swords, Infinity as InfinityIcon } from "lucide-react";
import { Github } from "@/components/ui/github-icon";

export function AboutClient({ lng }: { lng: string }) {
  const { t } = useTranslation(lng, 'about');

  const whyTitle = t('about.tournament.why.title', { defaultValue: '' }) as string;
  const whyText = t('about.tournament.why.text', { defaultValue: '' }) as string;
  const timeTitle = t('about.tournament.time.title', { defaultValue: '' }) as string;
  const timeP1 = t('about.tournament.time.p1', { defaultValue: '' }) as string;
  const timeP2 = t('about.tournament.time.p2', { defaultValue: '' }) as string;
  const timeP3 = t('about.tournament.time.p3', { defaultValue: '' }) as string;
  const serverText = t('about.tournament.server.text', { defaultValue: '' }) as string;

  return (
    <div className="data-page about-page">
      <PageHeading icon={<Crown />} title={t("about.title")} description={t("about.description")} />

      {/* Mission & What is Chess960v2 */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <section className="lg:col-span-3 space-y-8">
          <div className="card bg-base-100 shadow-none border border-base-content/5 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
            <div className="card-body p-6 md:p-7">
              <h2 className="text-2xl md:text-3xl font-semibold flex items-center gap-3">
                <Brain className="size-8 text-primary shrink-0" />
                {t('about.mission.title')}
              </h2>
              <p className="text-sm md:text-base text-base-content/80 leading-relaxed mt-4">
                {t('about.mission.text')}
              </p>
            </div>
          </div>

          <div className="card bg-base-200/50 backdrop-blur-sm border border-base-content/5">
            <div className="card-body p-6 md:p-7 space-y-6">
              <h2 className="text-2xl md:text-3xl font-semibold">
                {t('about.format.title', { defaultValue: 'What is Chess960v2?' })}
              </h2>
              <div className="space-y-4 text-sm md:text-base text-base-content/70 leading-relaxed">
                <p>{t('about.format.p1', { defaultValue: '' })}</p>
                <p>{t('about.format.p2', { defaultValue: '' })}</p>
                {t('about.format.p3', { defaultValue: '' }) && (
                  <p>{t('about.format.p3', { defaultValue: '' })}</p>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="lg:col-span-2 space-y-8">
          <div className="card bg-neutral text-neutral-content shadow-none border border-white/5 relative overflow-hidden">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />

            <div className="card-body p-7 relative z-10">
              <h3 className="text-2xl font-semibold mb-8 flex items-center gap-2">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <InfinityIcon className="size-6 text-primary " />
                </div>
                {t('about.format.points', { defaultValue: 'Why it matters' })}
              </h3>
              <ul className="space-y-8 list-none">
                {[
                  { key: 'control', icon: Swords, color: 'text-blue-400' },
                  { key: 'creativity', icon: Brain, color: 'text-purple-400' },
                  { key: 'variety', icon: InfinityIcon, color: 'text-emerald-400' },
                  { key: 'rules', icon: Crown, color: 'text-amber-400' }
                ].map((item) => (
                  <li key={item.key} className="flex gap-5 group">
                    <div className="flex-shrink-0 size-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:scale-110 group-hover:bg-primary/20 transition-all duration-300">
                      <item.icon className={`size-6 ${item.color}`} />
                    </div>
                    <div className="flex flex-col justify-center">
                      <span className="text-lg font-bold block leading-tight text-white group-hover:text-primary transition-colors">
                        {t(`about.format.bullets.${item.key}`, { defaultValue: '' })}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Subtle footer icon or element to fill space if needed, but we removed h-full */}
            </div>
          </div>
        </section>
      </div>

      {/* Meaning & Benefits */}
      <section className="bg-base-100 rounded-[2rem] md:rounded-[3rem] p-6 md:p-16 shadow-inner border border-base-content/5 space-y-12">
        <div className="max-w-3xl">
          <h2 className="text-2xl md:text-3xl font-semibold mb-4">{t('about.meaning.title', { defaultValue: '' })}</h2>
          <p className="text-sm md:text-base text-base-content/70 leading-relaxed">{t('about.meaning.text', { defaultValue: '' })}</p>
        </div>

        {t('about.benefits.title', { defaultValue: '' }) && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pt-8 border-t border-base-content/10">
            {[
              { key: 'mem', icon: Brain, color: 'text-blue-500', bg: 'bg-blue-500/10' },
              { key: 'control', icon: Swords, color: 'text-red-500', bg: 'bg-red-500/10' },
              { key: 'variety', icon: InfinityIcon, color: 'text-purple-500', bg: 'bg-purple-500/10' },
              { key: 'pure', icon: Crown, color: 'text-amber-500', bg: 'bg-amber-500/10' }
            ].map((benefit) => (
              <div key={benefit.key} className="space-y-4">
                <div className={`size-12 ${benefit.bg} rounded-2xl flex items-center justify-center`}>
                  <benefit.icon className={`size-6 ${benefit.color}`} />
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-2">{t(`about.benefits.items.${benefit.key}.title`, { defaultValue: '' })}</h4>
                  <p className="text-base-content/60 leading-relaxed">{t(`about.benefits.items.${benefit.key}.text`, { defaultValue: '' })}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Tournament & Hardware */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <section className="lg:col-span-2 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
            <div className="badge badge-secondary badge-lg py-4 px-6 font-semibold uppercase tracking-widest w-fit">{t('about.tournament.badge', { defaultValue: 'Tournament' })}</div>
            <h2 className="text-2xl sm:text-4xl font-semibold">{t('about.tournament.title')}</h2>
          </div>

          <div className="prose prose-xl max-w-none text-base-content/80 leading-relaxed space-y-8">
            <p className="font-medium text-base-content">{t('about.tournament.p1')}</p>
            <p>{t('about.tournament.p2')}</p>

            {whyTitle && (
              <div className="bg-base-200/50 p-8 rounded-3xl border border-primary/10">
                <h3 className="text-2xl font-semibold !mt-0 !mb-4 flex items-center gap-2">
                  <Swords className="size-6 text-primary" />
                  {whyTitle}
                </h3>
                <p>{whyText}</p>
              </div>
            )}

            {timeTitle && (
              <div className="space-y-4">
                <h3 className="text-2xl font-semibold flex items-center gap-2">
                  <Cpu className="size-6 text-secondary" />
                  {timeTitle}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-base-100 shadow-sm p-4 rounded-xl border border-base-content/5">{timeP1}</div>
                  <div className="bg-base-100 shadow-sm p-4 rounded-xl border border-base-content/5">{timeP2}</div>
                  {timeP3 && <div className="sm:col-span-2 bg-base-100 shadow-sm p-4 rounded-xl border border-base-content/5">{timeP3}</div>}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="space-y-8">
          <div className="card bg-neutral text-neutral-content shadow-none p-2 rounded-[2.5rem]">
            <div className="card-body p-8 space-y-6">
              <h3 className="text-2xl font-semibold flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <HardDrive className="size-6 text-primary" />
                </div>
                {t('about.tournament.infrastructure.title')}
              </h3>

              {serverText && (
                <p className="text-base opacity-70 font-medium leading-relaxed">{serverText}</p>
              )}
            </div>
          </div>

          <div className="card bg-base-100 shadow-none border border-base-content/5">
            <div className="card-body p-8">
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Github className="size-5" />
                {t('about.tech.title')}
              </h3>
              <div className="flex flex-wrap gap-2">
                {['Next.js', 'Supabase', 'Tailwind', 'i18next'].map(tech => (
                  <span key={tech} className="badge badge-outline py-3 px-4 font-bold">{tech}</span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Open Source & Creator */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="card bg-base-100 shadow-none p-7 space-y-6 relative overflow-hidden group">
          <Github className="absolute -bottom-10 -right-10 size-40 opacity-5 transition-transform group-hover:scale-110" />
          <h2 className="text-3xl font-semibold">{t('about.openSource.title')}</h2>
          <p className="text-lg text-base-content/70 leading-relaxed relative z-10">{t('about.openSource.text')}</p>
          <div className="card-actions pt-4">
            <a
              className="btn btn-neutral btn-lg rounded-2xl px-10 font-semibold group hover:bg-black transition-colors"
              href="https://github.com/lavren1974/Chess960v2"
              target="_blank"
              rel="noreferrer"
            >
              {t('about.openSource.button')}
              <Github className="size-5 transition-transform group-hover:rotate-12" />
            </a>
          </div>
        </section>

        <section className="card bg-base-200 shadow-inner p-7 space-y-6">
          <h2 className="text-3xl font-semibold">{t('about.creator.title')}</h2>
          <p className="text-lg text-base-content/70 leading-relaxed">{t('about.creator.p1')}</p>
          <div className="flex items-center gap-3 pt-4">
            <div className="size-12 rounded-full bg-primary flex items-center justify-center text-primary-content font-semibold">LA</div>
            <div>
              <div className="font-semibold">Lavren1974</div>
              <div className="text-xs font-bold opacity-50 uppercase tracking-widest">Main Developer</div>
            </div>
          </div>
        </section>
      </div>

      {/* Support Section — `id` is the target of the "Support the project" link below.
          scroll-mt keeps the heading clear of the sticky navbar when jumped to. */}
      <section
        id="support"
        className="scroll-mt-24 bg-neutral text-neutral-content rounded-[3rem] p-12 md:p-16 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px]" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-semibold">{t('about.support.title')}</h2>
            <p className="text-sm md:text-base text-neutral-content/70 leading-relaxed">{t('about.support.text')}</p>
          </div>
          <div className="space-y-4">
            {[
              { label: t('about.support.btcLabel'), value: 'bc1ql9vqxezwg2wqml5tc5wtvzsj85gzwflslkp080' }
            ].map(wallet => (
              <div key={wallet.label} className="bg-white/5 p-6 rounded-[2rem] border border-white/10 hover:bg-white/10 transition-colors group">
                <div className="text-xs uppercase font-semibold tracking-widest opacity-40 mb-2">{wallet.label}</div>
                <div className="font-mono text-sm break-all font-bold group-hover:text-primary transition-colors cursor-copy">{wallet.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="text-center space-y-12 py-12">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight">{t('about.cta.title')}</h2>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="results" className="btn btn-glass btn-xl px-12 rounded-2xl shadow-none group">
              {t('about.cta.watch')} <Swords className="size-5 transition-transform group-hover:rotate-12" />
            </Link>
            <Link href="register" className="btn btn-premium btn-xl px-12 rounded-2xl shadow-none group">
              {t('about.cta.join')} <Crown className="size-5 transition-transform group-hover:scale-110" />
            </Link>
          </div>
        </div>

        <div className="pt-12 border-t border-base-content/10">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] opacity-30 mb-8">{t('about.links.title')}</p>
          <div className="flex flex-wrap gap-x-12 gap-y-6 justify-center">
            {[
              { label: t('about.links.github'), href: 'https://github.com/lavren1974/Chess960v2' },
              { label: t('about.links.telegram'), href: 'https://t.me/Chess960v2' },
              { label: t('about.links.support'), href: '#support' }
            ].map(link => (
              <a key={link.label} href={link.href} className="text-base font-semibold hover:text-primary transition-colors tracking-tighter">
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
