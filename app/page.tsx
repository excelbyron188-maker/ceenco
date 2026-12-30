import Quote from "@/components/Quote";
import { getContent, safeImage } from "@/lib/content";
import { toNigerian } from "@/lib/whatsapp";
import { ArrowRight, Play, Star, Sun, BatteryCharging, Zap, ShieldCheck, Leaf, Sparkles } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { s, items } = await getContent();
  const number = toNigerian(s.whatsapp_sales) || toNigerian(s.whatsapp_main);
  const hero = safeImage(s.hero_image);
  const of = (t: string) => items.filter((i) => i.type === t);
  const stars = Math.min(5, Math.max(0, Number(s.rating) || 0));
  const solutions = of("solution").slice(0, 3);
  const services = of("service").slice(0, 3);
  const projects = of("project").slice(0, 3);
  const team = of("team").slice(0, 3);
  const business = {
    "@context": "https://schema.org", "@type": "LocalBusiness", name: s.gn_company,
    url: process.env.BETTER_AUTH_URL, telephone: s.phone || undefined, email: s.email || undefined,
    address: s.address || undefined, sameAs: [s.facebook, s.instagram, s.tiktok].filter(Boolean),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business).replace(/</g, "\\u003c") }} />
      <div className="home-page">
        <header className="home-topbar">
          <Link href="/" className="brand-lockup"><span className="brand-mark"><Sun size={21} /></span><span>{s.gn_company || "Ceenco Solar"}<small>POWERING A CLEANER FUTURE</small></span></Link>
          <div className="topbar-links"><Link href="/solutions">Explore solutions</Link><Link href="/contact" className="topbar-cta">Talk to an expert <ArrowRight size={15}/></Link></div>
        </header>

        <section className="hero-panel">
          <div className="hero-copy">
            {s.badge && <span className="eyebrow"><i />{s.badge}</span>}
            <h1>{s.headline || "Your energy."}<em>{s.headline_accent || "Your control. Your clean future."}</em></h1>
            <p className="hero-description">{s.intro_text}</p>
            <div className="hero-actions">
              {number && <Quote number={number} template={s.template_quote} label={s.cta_label || "Get started"} />}
              {s.demo_url?.startsWith("https://") && <a className="hero-secondary" href={s.demo_url} target="_blank" rel="noopener noreferrer"><Play size={15} fill="currentColor"/>{s.demo_label || "Watch our story"}</a>}
            </div>
            {stars > 0 && <div className="rating-line"><span>{[1,2,3,4,5].map(n=><Star key={n} size={15} fill={n<=Math.round(stars)?"#E6B83F":"none"} stroke="#D9A82E"/>)}</span><b>{s.rating}</b><small>{s.rating_text}</small></div>}
          </div>
          <div className="hero-visual">
            <img src={hero || "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1400&q=85"} alt={s.gn_hero_alt || "Solar panels powering a modern home"} fetchPriority="high"/>
            <div className="hero-image-shade"/>
            <div className="hero-stat"><span className="stat-icon"><Zap size={17}/></span><small>{s.stat_label || "Smarter energy starts here"}</small><strong>{s.stat_value || "Clean power"}</strong><span className="stat-foot">A brighter way to power your space</span></div>
            <div className="hero-stamp"><Sun size={18}/><span>Live brighter.<br/><b>Live cleaner.</b></span></div>
          </div>
          <div className="hero-bottomline"><span>01 / CLEAN ENERGY, MADE SIMPLE</span><span>SCROLL TO EXPLORE ↓</span></div>
        </section>

        <section className="intro-strip">
          <div><span className="section-kicker">THE CEENCO DIFFERENCE</span><h2>Smarter energy<br/><em>for every space.</em></h2></div>
          <p>From homes to businesses, discover practical solar solutions designed to help you take control of your power, reduce dependence on the grid and move towards a cleaner future.</p>
          <div className="difference-icon"><Leaf size={28}/><span>Energy with<br/>a lighter footprint</span></div>
        </section>

        {solutions.length > 0 && <section className="visual-section">
          <div className="section-heading"><div><span className="section-kicker">POWER THAT WORKS FOR YOU</span><h2>Explore our <em>solutions</em></h2></div><Link href="/solutions" className="text-link">All solutions <ArrowRight size={16}/></Link></div>
          <div className="solution-grid">{solutions.map((i, index) => <Link href={`/item/${i.slug}`} key={i.id} className={`solution-card solution-card-${index+1}`}>
            <div className="solution-photo">{safeImage(i.imageUrl) ? <img src={safeImage(i.imageUrl)} alt={i.title} loading="lazy"/> : <img src={index===1?"https://images.unsplash.com/photo-1592833159155-c62df1b65634?auto=format&fit=crop&w=900&q=80":index===2?"https://images.unsplash.com/photo-1558008258-3256797b43f3?auto=format&fit=crop&w=900&q=80":"https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80"} alt="" loading="lazy"/>}<span className="photo-number">0{index+1}</span><span className="round-arrow"><ArrowRight size={18}/></span></div>
            <div className="solution-copy"><h3>{i.title}</h3><p>{i.body}</p></div>
          </Link>)}</div>
        </section>}

        <section className="feature-band"><div className="feature-symbol"><BatteryCharging size={34}/></div><div><span className="section-kicker">ENERGY THAT ADAPTS TO YOU</span><h2>More control.<br/><em>Less compromise.</em></h2><p>Thoughtfully selected systems, expert installation and support that keeps your energy working for you.</p></div><Link href="/contact" className="feature-link">Find your solution <ArrowRight size={17}/></Link><div className="feature-orbit orbit-one"/><div className="feature-orbit orbit-two"/></section>

        {services.length > 0 && <section className="visual-section service-section"><div className="section-heading"><div><span className="section-kicker">FROM FIRST QUESTION TO FULL POWER</span><h2>Expert care at <em>every step.</em></h2></div><Link href="/services" className="text-link">View services <ArrowRight size={16}/></Link></div><div className="service-grid">{services.map((i,index)=><Link href="/services" className="service-card" key={i.id}><span className="service-icon">{index===0?<Sun/>:index===1?<ShieldCheck/>:<Sparkles/>}</span><span className="service-index">0{index+1}</span><h3>{i.title}</h3><p>{i.body}</p><span className="service-arrow"><ArrowRight size={17}/></span></Link>)}</div></section>}

        {projects.length > 0 && <section className="visual-section projects-section"><div className="section-heading"><div><span className="section-kicker">BUILT FOR REAL LIFE</span><h2>Powering spaces.<br/><em>Changing everyday.</em></h2></div><span className="section-aside">A closer look at the work<br/>behind a brighter future.</span></div><div className="project-grid">{projects.map((i,index)=><article className="project-card" key={i.id}><div className="project-image">{safeImage(i.imageUrl)?<img src={safeImage(i.imageUrl)} alt={i.title} loading="lazy"/>:<img src={index%2===0?"https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&w=1000&q=80":"https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1000&q=80"} alt="" loading="lazy"/>}</div><span className="project-label">CEENCO PROJECT / 0{index+1}</span><h3>{i.title}</h3><p>{i.body}</p></article>)}</div></section>}

        {team.length > 0 && <section className="team-section"><div className="section-heading"><div><span className="section-kicker">PEOPLE BEHIND THE POWER</span><h2>Good energy starts<br/>with <em>good people.</em></h2></div></div><div className="team-grid">{team.map((i,index)=><article className="team-card" key={i.id}>{safeImage(i.imageUrl)?<img src={safeImage(i.imageUrl)} alt={i.title} loading="lazy"/>:<div className="team-placeholder">{i.title.split(" ").map(x=>x[0]).slice(0,2).join("")}</div>}<h3>{i.title}</h3><p>{i.body}</p></article>)}</div></section>}

        <section className="closing-panel"><span className="section-kicker">YOUR NEXT CHAPTER STARTS HERE</span><h2>Ready to make the<br/><em>switch to smarter energy?</em></h2><p>Tell us what you need. We’ll help you find a solar solution that makes sense for your space.</p>{number && <Quote number={number} template={s.template_quote} label={s.cta_label || "Talk to Ceenco"} />}</section>
        <footer className="home-footer"><span>© {new Date().getFullYear()} {s.gn_company || "Ceenco Solar"}</span><span>ENERGY FOR A BETTER TOMORROW</span><Link href="/privacy">Privacy</Link></footer>
      </div>
    </>
  );
}
