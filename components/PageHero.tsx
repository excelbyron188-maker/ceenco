import { ArrowDownRight, Sun } from "lucide-react";

export default function PageHero({ eyebrow, title, description, image, index }: {
  eyebrow: string; title: string; description: string; image: string; index: string;
}) {
  return (
    <section className="page-hero">
      <div className="page-hero-copy">
        <span className="page-hero-kicker"><Sun size={14}/>{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
        <a href="#page-content" className="page-hero-scroll">Explore this page <ArrowDownRight size={17}/></a>
      </div>
      <div className="page-hero-art">
        <img src={image} alt="" fetchPriority="high"/>
        <div className="page-hero-art-shade"/>
        <span className="page-hero-index">{index} <i/> CEENCO SOLAR</span>
        <div className="page-hero-note"><span>POWERING WHAT MATTERS</span><strong>Clean energy.<br/>Clear decisions.</strong></div>
      </div>
      <span className="page-hero-watermark">{index}</span>
    </section>
  );
}
