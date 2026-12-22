import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\\/$/, '');
type Content = { home?: any; about?: any; portfolio?: any; services?: any; clients?: any };

function useContent() {
  const [data, setData] = useState<Content>({});
  useEffect(() => {
    let active = true;
    Promise.all(['home', 'about', 'portfolio', 'services', 'clients'].map(async key => {
      try {
        const response = await fetch(API + '/content/' + key);
        if (response.ok) {
          const json = await response.json();
          return [key, json.data] as const;
        }
      } catch { /* Keep the designed fallback content available when the API is offline. */ }
      return [key, null] as const;
    })).then(rows => {
      if (active) setData(Object.fromEntries(rows.filter(row => row[1])) as Content);
    });
    return () => { active = false; };
  }, []);
  return data;
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);
  return <header>
    <Link className="logo" to="/" onClick={close}>OMS<span>.</span></Link>
    <button className="menu" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
    <nav className={menuOpen ? 'open' : ''}>
      <NavLink to="/about" onClick={close}>About</NavLink>
      <NavLink to="/portfolio" onClick={close}>Portfolio</NavLink>
      <NavLink to="/services" onClick={close}>Services</NavLink>
      <NavLink to="/clients" onClick={close}>Clients</NavLink>
      <Link className="cta" to="/contact" onClick={close}>Start Project ↗</Link>
    </nav>
  </header>;
}

function Footer() {
  return <footer><Link className="logo" to="/">OMS<span>.</span></Link><p>Good ideas deserve great execution.</p><small>© OMS. All creative rights reserved.</small></footer>;
}

function PageShell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <><Header /><main className={'inner-page ' + className}>{children}</main><Footer /></>;
}

function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: ReactNode; description?: string }) {
  return <div className="page-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>;
}

function HomePage({ data }: { data: Content }) {
  const services = data.services?.items || data.services || [];
  const works = data.portfolio?.items || data.portfolio || [];
  return <PageShell className="home-page">
    <section className="hero">
      <div className="eyebrow">INDEPENDENT CREATIVE &amp; MARKETING AGENCY</div>
      <h1>{data.home?.heroTitle || <>MAKE<br />YOUR <em>MARK</em>.</>}</h1>
      <div className="hero-bottom"><p>{data.home?.heroSubtitle || 'We turn sharp ideas into meaningful brands, content and experiences.'}</p><Link to="/about">DISCOVER OMS <ArrowUpRight size={18} /></Link></div>
      <div className="orb" />
    </section>
    <section className="home-preview">
      <span className="eyebrow">WHAT WE DO</span><h2>Ideas into impact.</h2>
      <div className="preview-links"><Link to="/about">Meet OMS ↗</Link><Link to="/services">Explore services ↗</Link><Link to="/portfolio">View selected work ↗</Link></div>
      {services.slice(0, 3).map((service: any, index: number) => <div className="service" key={service.id || index}><span>{service.number || String(index + 1).padStart(2, '0')}</span><h3>{service.title}</h3><p>{service.description}</p></div>)}
      {!works.length && <p className="muted">Explore our work and services to see what we can build together.</p>}
    </section>
    <section className="home-contact"><span className="eyebrow">HAVE A PROJECT IN MIND?</span><h2>Let's make<br /><em>something matter.</em></h2><Link className="cta" to="/contact">START A PROJECT <ArrowUpRight size={17} /></Link></section>
  </PageShell>;
}

function AboutPage({ data }: { data: Content }) {
  return <PageShell><PageIntro eyebrow="A DIFFERENT KIND OF AGENCY" title={data.about?.title || <>We make brands <em>impossible</em> to ignore.</>} description={data.about?.description || 'Strategy meets imagination. We bring clarity to your message and character to every touchpoint — creating work that feels as good as it performs.'} />
    <section className="about-statements">
      <article className="statement-card mission-card">
        <span className="eyebrow">01 / MISSION</span>
        <h2>Our <em>Mission</em></h2>
        <p>Our Awareness and Our Commitment to your business is our every day's Focus to prove it and we will forever be here to Support with a Supreme Quality as well as an Affordable Cost. We are guiding our clients in maintaining the balance between expression of design and business solutions.</p>
      </article>
      <article className="statement-card vision-card">
        <span className="eyebrow">02 / VISION</span>
        <h2>Our <em>Vision</em></h2>
        <p>Our Vision is to deliver results-oriented marketing programs and brand activation campaigns that enhance our clients' awareness, leverage their sales, and support their growth. We're Passionate about what we do as well as our Seriousness about our successful future. Our ambitious experts never fear to take small risks and believe in the provision of highest quality services</p>
      </article>
    </section>
    <section className="editorial-block"><h2>Strategy meets imagination.</h2><p>We connect clear thinking with creative execution to help businesses communicate with confidence, build meaningful relationships and move forward.</p><Link className="cta" to="/services">EXPLORE OUR SERVICES <ArrowUpRight size={17} /></Link></section>
  </PageShell>;
}

function PortfolioPage({ data }: { data: Content }) {
  const works = data.portfolio?.items || data.portfolio || [];
  return <PageShell><PageIntro eyebrow="SELECTED WORK" title={<>Made to <em>be seen.</em></>} description="A selection of the ideas, stories and experiences we've helped bring to life." />
    <section className="content-section"><div className="grid">{works.map((work: any, index: number) => <article key={work.id || index}>{(work.coverUrl || work.imageUrl) && <img src={work.coverUrl || work.imageUrl} alt={work.title || 'OMS project'} />}<small>{work.category}</small><h3>{work.title}</h3>{work.description && <p>{work.description}</p>}{work.kind === 'video' && work.mediaUrl && <a href={work.mediaUrl} target="_blank" rel="noreferrer">Watch video ↗</a>}</article>)}</div>{!works.length && <p className="muted">Our selected work will appear here soon. Check back for updates.</p>}</section>
  </PageShell>;
}

const traditionalServices = [
  'Media Buying "TV & Radio"', 'Production', 'Indoor & Outdoor Advertising', 'PR "Booths & Events"',
  'Designs & Printing Services', 'CI & Branding', 'Digital Marketing & Social Media', 'BTL'
];
const digitalServices = [
  'Website Design & Development', 'Social Media Management', 'Digital Media Buying',
  'Creative Concept', 'SMS / LBA Campaigns'
];
const serviceDetails = [
  { code: 'A.1', category: 'TRADITIONAL MARKETING', title: 'Branding', description: "Your brand is not a product, a website, a logo or your company name. It's a hard-to-pin-down feeling. It's also the thing that separates a mediocre brand from a great one. At OMS, we will work with you to develop a comprehensive brand strategy that helps position your company, and ensure that if stands out and remains memorable in the mind of the consumer." },
  { code: 'A.2', category: 'TRADITIONAL MARKETING', title: 'Indoor & Outdoor Advertising', description: 'The presence of indoor & outdoor advertising continually reaches consumers where they live, work, shop and play to deliver your marketing/promotional message as they travel throughout their daily life. With repeated familiarity, exposure and retention, OMS will help you reach your targeted audience to make a choice at the point of decision.' },
  { code: 'A.3', category: 'TRADITIONAL MARKETING', title: 'PR "Booths & Events"', description: 'Our wealth of PR experience and know-how, combined with our addiction to perfection, means great things for your business. We love to build a fruitful relationships with our clients, using our tried-and-true business processes, excellent communication, and red carpet treatment.' },
  { code: 'A.4', category: 'TRADITIONAL MARKETING', title: 'Media Buying "TV & Radio"', description: 'Media planning and buying is af the heart of everything we do. We have the wealth of experience needed to expertly guide our clients through the maze of media options and innovative technology solutions existing in the market.' },
  { code: 'A.5', category: 'TRADITIONAL MARKETING', title: 'Designs & Printing Services', description: 'Create a personality for your products with customized designs that reflects your brand identity and core values. Your printed marketing materials are the only remnants of your company that are left behind to your customers. Make sure that they pass the fest.' },
  { code: 'B.1', category: 'DIGITAL MARKETING', title: 'Web Design & Development', description: 'Website design is more than just beautiful images, if fells your audience a story, conveys your brand personality, engages and informs the user while at the same Time inspiring them to take action. with OMS, custom website designs with strategic insights are created to generate greater brand engagement, higher conversions and measurable results.' },
  { code: 'B.2', category: 'DIGITAL MARKETING', title: 'Social Media Management', description: 'Social media marketing is essential for a successful online marketing strategy. At OMS, we don\'t do planning only, we do Management as well! Social Media Management can help you better understand the tools available to you, the benefits of the different networks, and most importantly, help you plan and execute your social media strategy accordingly with 24H service.' },
  { code: 'B.3', category: 'DIGITAL MARKETING', title: 'Digital Media Buying', description: 'Through an extensive network of partners and suppliers, OMS offers a wide array of digital advertising media to promote any campaign communicating effectively for your target audience such as Google Adwords, FB Ads, Youtube, High traffic Websites, Bloggers and influencers & a lot more...' },
  { code: 'B.4', category: 'DIGITAL MARKETING', title: 'Creative Concept', description: "We believe that the idea is the center of an organization's universe, and it should be thoughtfully developed, nurtured, tracked and amplified to positively differentiate and position it in the market. At OMS, we work with organizations both new and renowned to discover special qualities, shape experiences, and evoke the brand's essence at every touch point." },
  { code: 'B.5', category: 'DIGITAL MARKETING', title: 'SMS / LBA Campaigns', description: 'We deliver the solutions that prepare our clients to meet the demands and seize the opportunities that mobile presents. At OMS, we take advantage of Geographic location (Location Based Advertisement) and user history to deliver an engaging personalized SMS campaigns and much more.' }
];

function ServicesPage() {
  return <PageShell className="dark-page"><PageIntro eyebrow="WHAT WE DO" title={<>Ideas into <em>impact.</em></>} description="From traditional marketing to digital campaigns, OMS brings strategy, creativity and execution together to move your business forward." />
    <section className="service-category traditional-category">
      <div className="category-heading"><span className="eyebrow">A / FULL-SERVICE CAMPAIGNS</span><h2>Traditional <em>Marketing</em></h2></div>
      <div className="service-list">{traditionalServices.map((service, index) => <div className="service-list-item" key={service}><span>{String(index + 1).padStart(2, '0')}</span><h3>{service}</h3></div>)}</div>
    </section>
    <section className="service-category digital-category">
      <div className="category-heading"><span className="eyebrow">B / DIGITAL-FIRST GROWTH</span><h2>Digital <em>Marketing</em></h2></div>
      <div className="service-list">{digitalServices.map((service, index) => <div className="service-list-item" key={service}><span>{String(index + 1).padStart(2, '0')}</span><h3>{service}</h3></div>)}</div>
    </section>
    <section className="service-details"><div className="details-heading"><span className="eyebrow">OUR EXPERTISE</span><h2>What we bring<br /><em>to the table.</em></h2></div>
      <div className="details-grid">{serviceDetails.map(item => <article className="service-detail-card" key={item.code}><span className="eyebrow">{item.code} / {item.category}</span><h3>{item.title}</h3><p>{item.description}</p></article>)}</div>
    </section>
    <section className="services-contact"><span className="eyebrow">HAVE A PROJECT IN MIND?</span><h2>Let's make<br /><em>it happen.</em></h2><Link className="cta" to="/contact">LET'S WORK TOGETHER <ArrowUpRight size={17} /></Link></section>
  </PageShell>;
}

function ClientsPage({ data }: { data: Content }) {
  const clients = data.clients?.items || data.clients || [];
  return <PageShell><PageIntro eyebrow="GOOD COMPANY" title={<>Built on <em>partnership.</em></>} description="Great work comes from great collaboration. We're proud of the people and teams who trust us with their ideas." />
    <section className="content-section"><div className="logos">{clients.map((client: any, index: number) => <div key={client.id || index}>{client.logoUrl ? <img src={client.logoUrl} alt={client.name} /> : client.name}</div>)}</div>{!clients.length && <p className="muted">Our client stories will be featured here soon.</p>}</section>
  </PageShell>;
}

function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', company: '', service: '', message: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent) {
    event.preventDefault(); setError('');
    try {
      const response = await fetch(API + '/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const json = await response.json();
      if (!response.ok) throw new Error(json.message || 'Unable to submit');
      setSent(true);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to submit. Please retry.'); }
  }
  return <PageShell className="contact-page"><PageIntro eyebrow="GOT SOMETHING IN MIND?" title={<>Let's make<br /><em>something matter.</em></>} description="Tell us a little about your project. We'll be in touch to discuss the next step." />
    {sent ? <p className="success-message">Thanks — your project brief has been received.</p> : <form onSubmit={submit}><div className="fields">
      <input required placeholder="Your name" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} />
      <input required type="email" placeholder="Email address" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} />
      <input placeholder="Company" value={form.company} onChange={event => setForm({ ...form, company: event.target.value })} />
      <input placeholder="Service you're interested in" value={form.service} onChange={event => setForm({ ...form, service: event.target.value })} />
    </div><textarea required placeholder="Tell us about your project" value={form.message} onChange={event => setForm({ ...form, message: event.target.value })} />{error && <p className="error">{error}</p>}<button className="cta" type="submit">SEND PROJECT BRIEF <ArrowUpRight size={17} /></button></form>}
  </PageShell>;
}

function WebsiteRoutes() {
  const data = useContent();
  return <Routes>
    <Route path="/" element={<HomePage data={data} />} />
    <Route path="/about" element={<AboutPage data={data} />} />
    <Route path="/portfolio" element={<PortfolioPage data={data} />} />
    <Route path="/services" element={<ServicesPage />} />
    <Route path="/clients" element={<ClientsPage data={data} />} />
    <Route path="/contact" element={<ContactPage />} />
    <Route path="*" element={<HomePage data={data} />} />
  </Routes>;
}

export default function App() {
  return <BrowserRouter><WebsiteRoutes /></BrowserRouter>;
}
