import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, BrainCircuit, Code2, Layers3, MoveUpRight, Shuffle, Swords, Trophy } from "lucide-react";
import { getServerTranslation } from "@/app/i18n";
import { PositionPreview } from "@/components/home/position-preview";

// Independent Chess960 setups: opposite-color bishops, king between rooks.
const examples = [
  { white: "NRBQKBRN", black: "BRNQKNRB" },
  { white: "BRNQKNRB", black: "NBRKBNQR" },
  { white: "NBRKBNQR", black: "RBNQKNBR" },
  { white: "RBNQKNBR", black: "NRBQKBRN" },
];

export async function HomeContent({ lng }: { lng: string }) {
  const [{ t }, { t: common }] = await Promise.all([
    getServerTranslation(lng, "home"),
    getServerTranslation(lng, "common"),
  ]);
  const destinations = [
    { href: "standings", icon: Trophy, label: common("nav.standings"), text: t("studio.standingsText"), number: "01" },
    { href: "ratings", icon: MoveUpRight, label: common("nav.ratings"), text: t("studio.ratingsText"), number: "02" },
    { href: "results/all", icon: Swords, label: common("nav.results"), text: t("studio.resultsText"), number: "03" },
  ];

  return (
    <div className="home-page">
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="eyebrow"><span className="accent-dot" />{t("studio.eyebrow")}</div>
          <h1 id="hero-title">{t("studio.title")}<br /><span>{t("studio.titleAccent")}</span></h1>
          <p className="hero-description">{t("studio.description")}</p>
          <div className="hero-actions">
            <Link href={`/${lng}/standings`} className="btn btn-primary btn-lg">{t("studio.explore")}<ArrowUpRight className="size-4" /></Link>
            <Link href={`/${lng}/about`} className="btn btn-outline btn-lg">{t("studio.learn")}<ArrowRight className="size-4" /></Link>
          </div>
          <div className="hero-footnote"><Code2 className="size-4" /><span>{t("studio.openSource")}</span><span className="footnote-divider" /><span>Stockfish</span></div>
        </div>
        <PositionPreview
          examples={examples.map((pieces, index) => ({
            ...pieces,
            alt: t("studio.boardAlt", pieces),
            caption: t("studio.example", { number: String(index + 1).padStart(2, "0") }),
          }))}
          labels={{
            boardLabel: t("studio.boardLabel"),
            black: t("studio.black"),
            white: t("studio.white"),
            independent: t("studio.independent"),
            shuffle: t("studio.shuffle"),
          }}
        />
      </section>

      <section className="research-strip" aria-label={t("scale.title")}>
        <div className="research-intro"><Layers3 className="size-5" /><span>{t("studio.possibilities")}</span></div>
        <div className="research-stat"><strong>960</strong><span>{t("scale.statWhite")}</span></div>
        <span className="research-operator" aria-hidden="true">×</span>
        <div className="research-stat"><strong>960</strong><span>{t("scale.statBlack")}</span></div>
        <span className="research-operator" aria-hidden="true">=</span>
        <div className="research-stat research-total"><strong>{new Intl.NumberFormat(lng).format(921600)}</strong><span>{t("studio.combinations")}</span></div>
      </section>

      <section className="home-section" aria-labelledby="explore-title">
        <div className="section-heading"><div><div className="eyebrow">{t("studio.experiment")}</div><h2 id="explore-title">{t("studio.follow")}</h2></div><Link className="text-link" href={`/${lng}/news`}>{common("nav.news")}<ArrowUpRight className="size-4" /></Link></div>
        <div className="destination-grid">
          {destinations.map(({ href, icon: Icon, label, text, number }) => (
            <Link key={href} href={`/${lng}/${href}`} className="destination-card">
              <div className="destination-top"><span className="destination-icon"><Icon className="size-5" /></span><span className="destination-number">{number}</span></div>
              <h3>{label}<ArrowUpRight className="size-5" /></h3><p>{text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="concept-section" aria-labelledby="concept-title">
        <div className="concept-intro"><div className="eyebrow">{t("concept.badge")}</div><h2 id="concept-title">{t("studio.conceptTitle")}</h2><p>{t("studio.conceptText")}</p><Link href={`/${lng}/about`} className="text-link">{t("studio.learn")}<ArrowRight className="size-4" /></Link><div className="concept-symbol" aria-hidden="true"><Shuffle /><span>960<sup>2</sup></span></div></div>
        <div className="concept-steps">
          {([1, 2, 3] as const).map((step) => <div key={step} className="concept-step"><span className="step-number">0{step}</span><div><h3>{t(`concept.step${step}.title`)}</h3><p>{t(`concept.step${step}.text`)}</p></div>{step < 3 && <ArrowDown className="step-connector size-4" aria-hidden="true" />}</div>)}
        </div>
      </section>

      <section className="join-banner"><div className="join-icon" aria-hidden="true"><BrainCircuit /></div><div><div className="eyebrow">{t("creator.badge")}</div><h2>{t("studio.joinTitle")}</h2><p>{t("studio.joinText")}</p></div><Link href={`/${lng}/register`} className="btn btn-primary btn-lg">{t("buttons.create")}<ArrowUpRight className="size-4" /></Link></section>
    </div>
  );
}
