import Link from "next/link";
import EnquiryForm from "@/components/enquiry-form";
import { createClient } from "@/lib/supabase/server";

const leaders = [
  ["NK","Neeraj Kumar Singh","Owner & Proprietor"],
  ["RD","Rani Devi","Senior Leads Executive & Head of Human Resources"],
  ["SS","Shrijee Singh","Managing Director & Business Relationship Executive"],
  ["AS","Arnav Singh","Vice President, Marketing & Development / Business Strategy Lead"],
  ["AS","Anshool Singh","Head of Sales & Client Relations"]
];
const team = [
  ["Manish Pandey","Senior Web Developer"],["Harid Paswan","Application Developer"],["Amit Saxena","Backend Developer"],["Priya Dwivedi","UI/UX Designer"],
  ["Akshara Patel","Graphic & Visual Designer"],["Divya Singh","Social Media Executive"],["Mohit Yadav","Digital Marketing Executive"],["Rajnish Ranjan","Business Development Executive"],
  ["Anita Singh","Human Resources Executive"],["Shivam Soni","Frontend Developer"],["Aditya Barode","Mobile App Developer"],["Tarandeep Singh","SEO & Content Executive"],
  ["Kajal Agarwal","Client Support Executive"],["Dhruv Sharma","Software Tester & QA Executive"],["Suprit Raj","Technical Support Executive"],["Manvi Solanki","Content & Outreach Executive"]
];
const services = [
  "Web Application Development","Website Development","Mobile App Development","UI/UX Design","E-Commerce Development","API & Third-Party Integrations","Maintenance & Technical Support","AI-Powered Applications","Business Automation & SaaS","Blog & Article Website Development","Influencer Marketing","Talent Management","Digital Marketing","Paid Promotion Campaign Management","Performance-Based Marketing","Marketing Partnerships","Product Marketing","Social Media Marketing"
];
const audiences = ["Hotels, restaurants, cafés & resorts","Startups, founders & entrepreneurs","Small, medium & large businesses","Real estate, construction & architecture","E-commerce, retail & D2C brands","Fashion, beauty & lifestyle brands","Healthcare, hospitals & clinics","Schools, colleges, universities & EdTech","Publishers, authors & media companies","Marketing agencies, influencers & creators","NGOs & non-profit organizations","Manufacturing, exports & logistics","Travel, tourism & event businesses","Technology, IT & financial services","Professional consultants & personal brands"];
const faqs = [
  ["What does Bindass Enterprise build?","We design and develop websites, web applications, mobile apps, e-commerce experiences, business automation and digital marketing programmes."],
  ["Do you work with clients outside India?","Yes. Projects can be planned and delivered remotely for clients in India and international markets."],
  ["Can I request a custom scope?","Yes. Enterprise and custom projects are scoped after understanding the requirements, integrations, delivery plan and support needs."],
  ["How do I discuss a project?","Submit the enquiry form or contact the team by email or WhatsApp. A team member can follow up to understand the brief."]
];
export default async function Home() {
  const supabase = await createClient();
  const { data: liveMembers } = await supabase.from("team_members").select("full_name,job_title,is_leadership,sort_order").eq("is_active",true).order("is_leadership",{ascending:false}).order("sort_order");
  const leadershipRows = liveMembers ? liveMembers.filter(m=>m.is_leadership).map(m=>[m.full_name.split(" ").map(x=>x[0]).join("").slice(0,2),m.full_name,m.job_title]) : leaders;
  const teamRows = liveMembers ? liveMembers.filter(m=>!m.is_leadership).map(m=>[m.full_name,m.job_title]) : team;
  return <>
    <header className="header"><Link className="brand" href="/"><span>BE</span>Bindass Enterprise</Link><nav className="nav"><a href="#about">About</a><a href="#services">Services</a><a href="#team">Team</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a><a href="#contact">Contact</a><Link href="/portfolio">Portfolio</Link><Link href="/blog">Blog</Link><Link href="/careers">Careers</Link><Link href="/login">Client Login</Link></nav></header>
    <main>
      <section className="wrap hero"><div><p className="eyebrow">DIGITAL STUDIO · PATNA, INDIA · WORKING WORLDWIDE</p><h1>Build better.<br/><em>Grow boldly.</em></h1><p className="lead">We create thoughtful websites, powerful applications and practical digital systems that help businesses move forward.</p><a className="btn" href="#contact">Start a project ↗</a></div><div className="visual"><strong>IDEAS → IMPACT</strong></div></section>
      <section className="wrap soft" id="about"><p className="eyebrow">01 / WHO WE ARE</p><h2>Digital thinking.<br/><em>Business outcomes.</em></h2><p className="lead">Bindass Enterprise is a full-service web and app development studio helping businesses turn ambitious ideas into useful digital products. We combine product development, design, automation and marketing support in one remote-first delivery model.</p><p className="muted">Based in Patna, Bihar, India · Serving clients across India and international markets.</p></section>
      <section className="wrap" id="services"><div className="section-title"><div><p className="eyebrow">02 / WHAT WE DO</p><h2>Services built around<br/><em>your next move.</em></h2></div><p>One partner for your digital product, operations and growth requirements.</p></div><div className="cards">{services.map((s,i)=><article className="card" key={s}><p className="eyebrow">SERVICE {String(i+1).padStart(2,"0")}</p><h3>{s}</h3></article>)}</div></section>
      <section className="wrap soft"><div className="section-title"><div><p className="eyebrow">03 / WHO WE WORK WITH</p><h2>Built for ambitious<br/><em>businesses and teams.</em></h2></div><p>From independent professionals to established organizations and enterprise teams.</p></div><div className="audience-grid">{audiences.map(a=><div className="audience" key={a}>{a}</div>)}</div></section>
      <section className="wrap" id="team"><div className="section-title"><div><p className="eyebrow">04 / LEADERSHIP</p><h2>People behind<br/><em>the progress.</em></h2></div><p>Leadership board and multidisciplinary team.</p></div><div className="team">{leadershipRows.map(([i,n,r])=><article className="person" key={n}><div className="initial">{i}</div><b>{n}</b><small>{r}</small></article>)}</div><h3>Our team · 16</h3><div className="team">{teamRows.map(([n,r])=><article className="person" key={n}><div className="initial">{n.split(" ").map(x=>x[0]).join("").slice(0,2)}</div><b>{n}</b><small>{r}</small></article>)}</div></section>
      <section className="wrap soft" id="pricing"><p className="eyebrow">05 / PRICING GUIDANCE</p><h2>Clear starting points.<br/><em>Flexible scope.</em></h2><div className="price-grid"><article className="card"><h3>Website development</h3><p>Starter</p><h2>₹60,000</h2><p>Standard</p><h2>₹1,20,000</h2><p className="muted">Enterprise: custom quotation</p></article><article className="card"><h3>App development</h3><p>Starter</p><h2>₹5,00,000</h2><p>Standard</p><h2>Up to ₹20,00,000</h2><p className="muted">Enterprise: custom quotation</p></article><article className="card"><h3>Custom application / game</h3><p>Starter</p><h2>₹3,00,000</h2><p>Standard</p><h2>₹10,00,000</h2><p className="muted">Enterprise: custom quotation</p></article><article className="card"><h3>Marketing services</h3><h2>Custom</h2><p className="muted">Influencer, digital, social, product and partnership marketing are scoped according to objectives and campaign requirements.</p></article></div><p className="notice">Final pricing depends on scope, features, integrations, delivery requirements and applicable taxes. Hosting, third-party services and advertising spend may be additional.</p></section>
      <section className="wrap" id="faq"><p className="eyebrow">06 / FAQ</p><h2>Useful answers,<br/><em>without the guesswork.</em></h2><div className="faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
      <section className="wrap soft"><p className="eyebrow">07 / INSIGHTS</p><h2>Ideas, updates &amp;<br/><em>digital perspectives.</em></h2><Link className="btn" href="/blog">Read the blog ↗</Link></section>
      <section className="wrap soft"><p className="eyebrow">08 / CAREERS</p><h2>Work on meaningful<br/><em>digital projects.</em></h2><p className="lead">Explore current opportunities and apply through a verified website account.</p><Link className="btn" href="/careers">View career openings ↗</Link></section>
      <section className="wrap" id="contact"><p className="eyebrow">09 / START A CONVERSATION</p><h2>Let's build<br/><em>something useful.</em></h2><p className="lead">Share your requirements and the team can follow up to discuss the next steps.</p><p><a href="mailto:enquiry@bindassenterprise.in">enquiry@bindassenterprise.in</a> · <a href="tel:+917321973617">+91 73219 73617</a> · <a href="https://wa.me/918936817680" target="_blank" rel="noreferrer">WhatsApp</a></p><EnquiryForm/></section>
    </main><footer className="footer">© {new Date().getFullYear()} Bindass Enterprise · Patna, Bihar, India · <Link href="/portfolio">Portfolio</Link> · <Link href="/careers">Careers</Link></footer>
  </>;
}
