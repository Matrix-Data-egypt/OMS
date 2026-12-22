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

function ServicesPage({ data }: { data: Content }) {
  const services = data.services?.items || data.services || [];
  return <PageShell className="dark-page"><PageIntro eyebrow="WHAT WE DO" title={<>Ideas into <em>impact.</em></>} description="Creative thinking, focused strategy and practical execution — built around the goals that matter to your business." />
    <section className="content-section">{services.map((service: any, index: number) => <article className="service" key={service.id || index}><span>{service.number || String(index + 1).padStart(2, '0')}</span><h3>{service.title}</h3><p>{service.description}</p></article>)}{!services.length && <p className="muted">Our services are being updated. Contact us and tell us what you need.</p>}</section><Link className="cta" to="/contact">LET'S WORK TOGETHER <ArrowUpRight size={17} /></Link>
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
    <Route path="/services" element={<ServicesPage data={data} />} />
    <Route path="/clients" element={<ClientsPage data={data} />} />
    <Route path="/contact" element={<ContactPage />} />
    <Route path="*" element={<HomePage data={data} />} />
  </Routes>;
}

export default function App() {
  return <BrowserRouter><WebsiteRoutes /></BrowserRouter>;
}
