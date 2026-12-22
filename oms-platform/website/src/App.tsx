import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router-dom';
import { ArrowUpRight, ArrowDownRight, Menu, Moon, Sun, X, Linkedin, Youtube, Instagram, Facebook } from 'lucide-react';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/$/, '');
type Language = 'en' | 'ar';
type Theme = 'light' | 'dark';
type Content = { home?: any; about?: any; portfolio?: any; services?: any; clients?: any };
type Preferences = { language: Language; theme: Theme; setLanguage: (value: Language) => void; setTheme: (value: Theme) => void; t: (key: string) => string };
const translations: Record<string, [string, string]> = {
  home:['Home','الرئيسية'], about:['About','من نحن'], portfolio:['Portfolio','أعمالنا'], services:['Services','خدماتنا'], clients:['Client','عملاؤنا'], start:['Start Project','ابدأ مشروعك'],
  agency:['INDEPENDENT CREATIVE & MARKETING AGENCY','وكالة مستقلة للإبداع والتسويق'], make:['MAKE','اصنع'], your:['YOUR','بصمتك'], mark:['MARK','الخاصة'], heroText:['We turn sharp ideas into meaningful brands, content and experiences.','نحوّل الأفكار المميزة إلى علامات تجارية ومحتوى وتجارب تترك أثرًا.'],
  discover:['DISCOVER OMS','اكتشف OMS'], what:['WHAT WE DO','ماذا نقدم'], ideas:['Ideas into impact.','نحوّل الأفكار إلى تأثير.'], meet:['Meet OMS ↗','تعرّف على OMS ↗'], explore:['Explore services ↗','اكتشف خدماتنا ↗'], selected:['View selected work ↗','شاهد أعمالنا ↗'], exploreWork:['Explore our work and services to see what we can build together.','اكتشف أعمالنا وخدماتنا لتتعرف على ما يمكننا إنجازه معًا.'],
  projectMind:['HAVE A PROJECT IN MIND?','هل لديك مشروع في ذهنك؟'], letsMake:['Let’s make','لنصنع'], somethingMatter:['something matter.','شيئًا يستحق أن يُرى.'], startProject:['START A PROJECT','ابدأ مشروعًا'],
  different:['A DIFFERENT KIND OF AGENCY','وكالة بفكر مختلف'], aboutTitle:['We make brands impossible to ignore.','نجعل علامتك التجارية حاضرة ولا يمكن تجاهلها.'], aboutDesc:['Strategy meets imagination. We bring clarity to your message and character to every touchpoint — creating work that feels as good as it performs.','حيث تلتقي الاستراتيجية بالخيال. نمنح رسالتك وضوحًا وهويتك شخصية مميزة، ونصنع أعمالًا تجمع بين التأثير والأداء.'],
  why:['WHY CHOOSE US?','لماذا تختارنا؟'], dedicated:['Dedicated Teams','فرق عمل متخصصة'], partners:['True Partners','شركاء حقيقيون'], global:['Global Know-how','خبرة عالمية'], innovation:['Focus on Innovation','تركيز على الابتكار'], respect:['Respect for Client Needs','احترام احتياجات العميل'], respectDesc:['Respecting every client’s needs, culture, identity, and objectives.','نحترم احتياجات كل عميل وثقافته وهويته وأهدافه.'],
  mission:['Our Mission','مهمتنا'], missionText:['We focus on understanding your business and supporting it with high-quality, affordable creative and marketing solutions. We balance design expression with practical business goals.','نركز على فهم أعمالك ودعمها بحلول إبداعية وتسويقية عالية الجودة وبتكلفة مناسبة، مع تحقيق التوازن بين قوة التصميم والأهداف العملية للأعمال.'],
  vision:['Our Vision','رؤيتنا'], visionText:['To deliver results-oriented marketing and brand activation that build awareness, strengthen relationships and support sustainable growth.','تقديم حلول تسويقية وحملات تفعيل للعلامات التجارية تحقق نتائج ملموسة، وتعزز الوعي والعلاقات وتدعم النمو المستدام.'],
  servicesIntro:['From traditional marketing to digital campaigns, OMS brings strategy, creativity and execution together to move your business forward.','من التسويق التقليدي إلى الحملات الرقمية، تجمع OMS بين الاستراتيجية والإبداع والتنفيذ لدفع أعمالك إلى الأمام.'],
  traditional:['Traditional Marketing','التسويق التقليدي'], digital:['Digital Marketing','التسويق الرقمي'], branding:['Branding','بناء الهوية التجارية'], outdoor:['Indoor & Outdoor Advertising','الإعلانات الداخلية والخارجية'], events:['PR, Booths & Events','العلاقات العامة والأجنحة والفعاليات'], media:['Media Buying – TV & Radio','شراء المساحات الإعلامية – تلفزيون وراديو'], print:['Design & Printing Services','خدمات التصميم والطباعة'], web:['Website Design & Development','تصميم وتطوير المواقع'], social:['Social Media Management','إدارة منصات التواصل الاجتماعي'], digitalBuying:['Digital Media Buying','شراء الإعلانات الرقمية'], concept:['Creative Concept','الأفكار الإبداعية'], sms:['SMS / LBA Campaigns','حملات الرسائل والإعلانات المعتمدة على الموقع'], production:['Production & TV / Radio Broadcasting','الإنتاج والبث التلفزيوني والإذاعي'], btl:['BTL (Below-the-Line Marketing)','التسويق المباشر BTL'],
  selectedWork:['SELECTED WORK','نماذج من أعمالنا'], workDesc:['A selection of the ideas, stories and experiences we’ve helped bring to life.','مجموعة من الأفكار والقصص والتجارب التي ساهمنا في تحويلها إلى واقع.'], workSoon:['Our selected work will appear here soon.','ستظهر أعمالنا المختارة هنا قريبًا.'],
  clientsEyebrow:['GOOD COMPANY','شراكات نفخر بها'], clientsTitle:['Built on partnership.','نبني نجاحنا بالشراكة.'], clientsDesc:['Great work comes from great collaboration. We’re proud of the people and teams who trust us with their ideas.','تبدأ الأعمال المميزة بتعاون حقيقي. نفخر بالعملاء والفرق التي تثق بنا وبأفكارها.'],
  contactEyebrow:['GOT SOMETHING IN MIND?','هل لديك فكرة أو مشروع؟'], contactDesc:['Tell us a little about your project. We’ll be in touch to discuss the next step.','أخبرنا ببعض التفاصيل عن مشروعك، وسنتواصل معك لمناقشة الخطوة التالية.'],
  name:['Your name','الاسم'], email:['Email address','البريد الإلكتروني'], company:['Company','الشركة'], service:['Service you’re interested in','الخدمة التي تهتم بها'], message:['Tell us about your project','أخبرنا عن مشروعك'], send:['SEND PROJECT BRIEF','إرسال تفاصيل المشروع'], thanks:['Thanks — your project brief has been received.','شكرًا لك، استلمنا تفاصيل مشروعك.'], submitError:['Unable to submit. Please retry.','تعذر إرسال الطلب. حاول مرة أخرى.'],
  scroll:['SCROLL TO EXPLORE','مرر لاستكشاف الموقع'], footer:['Good ideas deserve great execution.','الأفكار الجيدة تستحق تنفيذًا مميزًا.'], rights:['© OMS. All creative rights reserved.','© OMS. جميع الحقوق الإبداعية محفوظة.'], expertise:['OUR EXPERTISE','خبراتنا'], details:['What we bring to the table.','ما نقدمه لك'], haveQuestions:['LET’S WORK TOGETHER','لنعمل معًا'], watch:['Watch video ↗','شاهد الفيديو ↗']
};
const PrefsContext = createContext<Preferences | null>(null);
function usePrefs() { const value = useContext(PrefsContext); if (!value) throw new Error('Preferences provider is missing'); return value; }
function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => localStorage.getItem('oms_language') === 'ar' ? 'ar' : 'en');
  const [theme, setThemeState] = useState<Theme>(() => localStorage.getItem('oms_theme') === 'light' ? 'light' : 'dark');
  const setLanguage = (value: Language) => { localStorage.setItem('oms_language', value); setLanguageState(value); };
  const setTheme = (value: Theme) => { localStorage.setItem('oms_theme', value); setThemeState(value); };
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.language = language;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#080808' : '#f4f2ee');
  }, [language, theme]);
  const value = useMemo(() => ({ language, theme, setLanguage, setTheme, t: (key: string) => translations[key]?.[language === 'ar' ? 1 : 0] ?? key }), [language, theme]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}
function localized(item: any, key: string, language: Language, fallback: string) {
  return item?.[key + (language === 'ar' ? 'Ar' : 'En')] || item?.[key] || fallback;
}
function useContent() {
  const [data, setData] = useState<Content>({});
  useEffect(() => {
    let active = true;
    Promise.all(['home','about','portfolio','services','clients'].map(async key => {
      try { const response = await fetch(API + '/content/' + key); if (response.ok) { const json = await response.json(); return [key, json.data] as const; } } catch { /* Keep fallback content available. */ }
      return [key, null] as const;
    })).then(rows => { if (active) setData(Object.fromEntries(rows.filter(row => row[1])) as Content); });
    return () => { active = false; };
  }, []);
  return data;
}
function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { language, setLanguage, theme, setTheme, t } = usePrefs();
  const close = () => setMenuOpen(false);
  return <header>
    <Link className="logo" to="/" onClick={close} aria-label="OMS Marketing"><img className="brand-logo" src={theme === 'dark' ? '/brand/oms-logo-dark.svg' : '/brand/oms-logo-light.svg'} alt="OMS Marketing" /></Link>
    <button className="menu" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
    <nav className={menuOpen ? 'open' : ''}>
      <NavLink to="/" onClick={close}>{t('home')}</NavLink><NavLink to="/about" onClick={close}>{t('about')}</NavLink><NavLink to="/portfolio" onClick={close}>{t('portfolio')}</NavLink><NavLink to="/services" onClick={close}>{t('services')}</NavLink><NavLink to="/clients" onClick={close}>{t('clients')}</NavLink><Link className="cta" to="/contact" onClick={close}>{t('start')} ↗</Link>
    </nav>
    <div className="site-controls">
      <button className="icon-control" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={theme === 'dark' ? 'Light mode' : 'Dark mode'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}</button>
      <button className="language-control" onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}>{language === 'en' ? 'عربي' : 'EN'}</button>
    </div>
  </header>;
}
function Footer() {
  const { t, theme, language } = usePrefs();
  const socialLabel = language === 'ar' ? 'تابعنا على منصات التواصل الاجتماعي' : 'Follow us on social media';
  const socials = [
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/oms-advertising-agency-911b5322b/', Icon: Linkedin },
    { name: 'YouTube', href: 'https://www.youtube.com/@omsadvertising7172', Icon: Youtube },
    { name: 'Instagram', href: 'https://www.instagram.com/oms_advertising/', Icon: Instagram },
    { name: 'Facebook', href: 'https://www.facebook.com/omsadvertisingagency', Icon: Facebook },
  ];
  return <footer className="site-footer">
    <div className="footer-brand"><Link className="logo" to="/" aria-label="OMS Marketing"><img className="brand-logo footer-brand-logo" src={theme === 'dark' ? '/brand/oms-logo-dark.svg' : '/brand/oms-logo-light.svg'} alt="OMS Marketing" /></Link><p>{t('footer')}</p></div>
    <div className="footer-social"><span className="eyebrow">{socialLabel}</span><div className="social-links">{socials.map(({ name, href, Icon }) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name} title={name}><Icon size={19} strokeWidth={1.8}/><span>{name}</span></a>)}</div></div>
    <small className="footer-rights">{t('rights')}</small>
  </footer>;
}
function PageShell({ children, className = '' }: { children: ReactNode; className?: string }) { return <><Header/><main className={'inner-page ' + className}>{children}</main><Footer/></>; }
function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: ReactNode; description?: string }) { return <div className="page-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>; }

function HomePage({ data }: { data: Content }) {
  const { t, language } = usePrefs();
  const services = data.services?.items || data.services || [];
  const fallback = language === 'ar' ? ['الإنتاج والبث التلفزيوني والإذاعي','الإعلانات الخارجية','بناء الهوية وإدارة الفعاليات','التسويق الرقمي','التسويق المباشر BTL'] : [t('production'),t('outdoor'), 'Branding & Events Management','Digital Marketing',t('btl')];
  const bannerImages = [
    data.home?.bannerImage1 || 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85',
    data.home?.bannerImage2 || 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=85',
    data.home?.bannerImage3 || 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=85'
  ];
  const bannerLabels = language === 'ar' ? ['أفكار تصنع الفرق','إبداع يجمعنا','نحوّل الرؤية إلى واقع'] : ['Ideas that move brands','Creativity in motion','Vision into reality'];
  return <PageShell className="home-page"><section className="hero"><div className="eyebrow">{t('agency')}</div><h1>{localized(data.home,'heroTitle',language,language === 'ar' ? 'اصنع بصمتك.' : 'MAKE YOUR MARK.')}</h1><div className="hero-bottom"><p>{localized(data.home,'heroSubtitle',language,t('heroText'))}</p><Link to="/about">{t('discover')} <ArrowDownRight size={18}/></Link></div><div className="orb"/></section>
    <section className="home-image-banner" aria-label="OMS visual highlights">{bannerImages.map((src,index)=><article className="home-banner-card" key={index}><img src={src} alt={bannerLabels[index]} loading="lazy"/><span>0{index+1}</span><h2>{bannerLabels[index]}</h2></article>)}</section>
    <section className="home-preview"><span className="eyebrow">{t('what')}</span><h2>{t('ideas')}</h2><div className="preview-links"><Link to="/about">{t('meet')}</Link><Link to="/services">{t('explore')}</Link><Link to="/portfolio">{t('selected')}</Link></div>
      <div className="home-service-preview">{fallback.map((name,index)=><div className="service" key={index}><span>✳</span><h3>{name}</h3><p>{language === 'ar' ? 'حلول متكاملة مصممة لدعم أهداف علامتك التجارية.' : 'Thoughtful execution built around your brand goals.'}</p></div>)}</div>
      {services.length > 0 && <p className="muted">{t('exploreWork')}</p>}
    </section><section className="home-contact"><span className="eyebrow">{t('projectMind')}</span><h2>{t('letsMake')}<br/><em>{t('somethingMatter')}</em></h2><Link className="cta" to="/contact">{t('startProject')} <ArrowUpRight size={17}/></Link></section>
  </PageShell>;
}
function AboutPage({ data }: { data: Content }) {
  const { t, language } = usePrefs();
  const reasons = ['dedicated','partners','global','innovation','respect'];
  const services = ['production','outdoor','events','digital','btl'];
  return <PageShell><PageIntro eyebrow={t('different')} title={localized(data.about,'title',language,t('aboutTitle'))} description={localized(data.about,'description',language,t('aboutDesc'))}/>
    <section className="about-image-feature"><div className="about-image-main"><img src={data.about?.imageUrl || 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1500&q=85'} alt={language === 'ar' ? 'فريق عمل إبداعي' : 'Creative team collaborating'} loading="lazy"/><span className="eyebrow">OMS / PEOPLE & IDEAS</span></div><div className="about-image-side"><img src="https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=900&q=85" alt={language === 'ar' ? 'تخطيط واستراتيجية' : 'Strategy session'} loading="lazy"/><img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=85" alt={language === 'ar' ? 'مساحة عمل حديثة' : 'Modern creative workspace'} loading="lazy"/></div></section>
    <section className="about-reasons"><div className="about-section-heading"><span className="eyebrow">{t('why')}</span><h2>{language === 'ar' ? 'شراكة تقوم على الثقة.' : 'A partnership built on trust.'}</h2></div><div className="reason-grid">{reasons.map((key,index)=><article className="reason-card" key={key}><span>✳</span><h3>{t(key)}</h3>{key==='respect'&&<p>{t('respectDesc')}</p>}</article>)}</div></section>
    <section className="about-services"><div><span className="eyebrow">{t('what')}</span><h2>{language === 'ar' ? 'من الفكرة إلى التنفيذ.' : 'From idea to execution.'}</h2></div><div className="about-service-list">{services.map((key,index)=><div key={key}><span>✳</span><h3>{t(key)}</h3></div>)}</div></section>
    <section className="about-statements"><article className="statement-card mission-card"><span className="eyebrow">{t('mission')}</span><h2>{t('mission')}</h2><p>{t('missionText')}</p></article><article className="statement-card vision-card"><span className="eyebrow">{t('vision')}</span><h2>{t('vision')}</h2><p>{t('visionText')}</p></article></section>
    <section className="editorial-block"><h2>{t('ideas')}</h2><p>{t('aboutDesc')}</p><Link className="cta" to="/services">{t('explore')} <ArrowUpRight size={17}/></Link></section>
  </PageShell>;
}
function PortfolioPage({ data }: { data: Content }) {
  const { t, language } = usePrefs(); const works = data.portfolio?.items || data.portfolio || [];
  return <PageShell><PageIntro eyebrow={t('selectedWork')} title={<>{language==='ar'?'أعمال':'Made to'} <em>{language==='ar'?'تترك أثرًا.':'be seen.'}</em></>} description={t('workDesc')}/><section className="content-section"><div className="grid">{works.map((work:any,index:number)=><article key={work.id||index}>{(work.coverUrl||work.imageUrl)&&<img src={work.coverUrl||work.imageUrl} alt={localized(work,'title',language,'OMS project')}/>}<small>{localized(work,'category',language,'')}</small><h3>{localized(work,'title',language,'')}</h3>{localized(work,'description',language,'')&&<p>{localized(work,'description',language,'')}</p>}{work.kind==='video'&&work.mediaUrl&&<a href={work.mediaUrl} target="_blank" rel="noreferrer">{t('watch')}</a>}</article>)}</div>{!works.length&&<p className="muted">{t('workSoon')}</p>}</section></PageShell>;
}
const serviceGroups = [
  { title:'traditional', items:['media','production','outdoor','events','print','branding'] },
  { title:'digital', items:['web','social','digitalBuying','concept','sms'] }
];
const detailKeys = ['branding','outdoor','events','media','print','web','social','digitalBuying','concept','sms'];
const detailDescriptions: Record<string,[string,string]> = {
  branding:['We build distinctive brand identities that connect your purpose with the people you want to reach.','نبني هويات تجارية مميزة تربط أهداف علامتك التجارية بالجمهور الذي تريد الوصول إليه.'],
  outdoor:['Reach people where they live, work, shop and move with clear, memorable outdoor communication.','تواصل مع جمهورك في أماكن تواجده من خلال رسائل إعلانية واضحة وسهلة التذكر.'],
  events:['Create meaningful brand experiences through public relations, booths, activations and events.','اصنع تجارب مميزة لعلامتك التجارية من خلال العلاقات العامة والأجنحة والأنشطة والفعاليات.'],
  media:['Plan and place your message across TV and radio channels with a focused media strategy.','خطط لوصول رسالتك عبر قنوات التلفزيون والإذاعة من خلال استراتيجية إعلامية مدروسة.'],
  print:['Bring your brand to life through thoughtful design and high-quality printed materials.','أظهر هوية علامتك التجارية من خلال تصميمات مدروسة ومطبوعات عالية الجودة.'],
  web:['Create a digital home that tells your story, engages visitors and inspires action.','أنشئ واجهة رقمية تحكي قصتك وتجذب الزوار وتشجعهم على التفاعل.'],
  social:['Build an active and consistent social presence with thoughtful content and management.','ابنِ حضورًا متسقًا وفعالًا على منصات التواصل بمحتوى وإدارة احترافية.'],
  digitalBuying:['Reach the right audience through focused digital media planning and buying.','صل إلى الجمهور المناسب من خلال تخطيط وشراء الإعلانات الرقمية بذكاء.'],
  concept:['Turn a strong idea into a distinctive creative direction across every touchpoint.','حوّل الفكرة القوية إلى توجه إبداعي مميز يظهر في كل نقاط التواصل.'],
  sms:['Deliver relevant mobile messages and location-aware campaigns to your audience.','قدّم رسائل هاتفية وحملات تعتمد على الموقع لتصل إلى جمهورك في الوقت المناسب.']
};
function ServicesPage() {
  const { t, language } = usePrefs();
  return <PageShell className="dark-page"><PageIntro eyebrow={t('what')} title={<>{language==='ar'?'أفكار تصنع':'Ideas into'} <em>{language==='ar'?'التأثير.':'impact.'}</em></>} description={t('servicesIntro')}/>
    {serviceGroups.map(group=><section className={'service-category '+group.title+'-category'} key={group.title}><div className="category-heading"><span className="eyebrow">{group.title==='traditional'?'A / FULL-SERVICE CAMPAIGNS':'B / DIGITAL-FIRST GROWTH'}</span><h2>{t(group.title)}</h2></div><div className="service-list">{group.items.map((key,index)=><div className="service-list-item" key={key}><span>✳</span><h3>{t(key)}</h3></div>)}</div></section>)}
    <section className="service-details"><div className="details-heading"><span className="eyebrow">{t('expertise')}</span><h2>{t('details')}</h2></div><div className="details-grid">{detailKeys.map((key,index)=><article className="service-detail-card" key={key}><span className="eyebrow">{t(index<5?'traditional':'digital')}</span><h3>{t(key)}</h3><p>{detailDescriptions[key][language==='ar'?1:0]}</p></article>)}</div></section>
    <section className="services-contact"><span className="eyebrow">{t('projectMind')}</span><h2>{t('letsMake')}<br/><em>{t('somethingMatter')}</em></h2><Link className="cta" to="/contact">{t('haveQuestions')} <ArrowUpRight size={17}/></Link></section>
  </PageShell>;
}
function ClientsPage({ data }: { data: Content }) {
  const { t, language } = usePrefs(); const clients = data.clients?.items || data.clients || [];
  return <PageShell><PageIntro eyebrow={t('clientsEyebrow')} title={<>{language==='ar'?'نجاحنا يبدأ':'Built on'} <em>{language==='ar'?'بالشراكة.':'partnership.'}</em></>} description={t('clientsDesc')}/><section className="content-section"><div className="logos">{clients.map((client:any,index:number)=><div key={client.id||index}>{client.logoUrl?<img src={client.logoUrl} alt={localized(client,'name',language,'Client')}/>:localized(client,'name',language,'')}</div>)}</div>{!clients.length&&<p className="muted">{language==='ar'?'سيتم عرض قصص عملائنا هنا قريبًا.':'Our client stories will be featured here soon.'}</p>}</section></PageShell>;
}
function ContactPage() {
  const { t } = usePrefs();
  const [form,setForm]=useState({name:'',email:'',company:'',service:'',message:''}); const [sent,setSent]=useState(false); const [error,setError]=useState('');
  async function submit(event:FormEvent){event.preventDefault();setError('');try{const response=await fetch(API+'/projects',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});const json=await response.json();if(!response.ok)throw new Error(json.message||t('submitError'));setSent(true)}catch(reason){setError(reason instanceof Error?reason.message:t('submitError'))}}
  return <PageShell className="contact-page"><PageIntro eyebrow={t('contactEyebrow')} title={<>{t('letsMake')}<br/><em>{t('somethingMatter')}</em></>} description={t('contactDesc')}/>{sent?<p className="success-message">{t('thanks')}</p>:<form onSubmit={submit}><div className="fields"><input required placeholder={t('name')} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><input required type="email" placeholder={t('email')} value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><input placeholder={t('company')} value={form.company} onChange={e=>setForm({...form,company:e.target.value})}/><input placeholder={t('service')} value={form.service} onChange={e=>setForm({...form,service:e.target.value})}/></div><textarea required placeholder={t('message')} value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/>{error&&<p className="error">{error}</p>}<button className="cta" type="submit">{t('send')} <ArrowUpRight size={17}/></button></form>}</PageShell>;
}
function WebsiteRoutes() {
  const data=useContent();
  return <Routes><Route path="/" element={<HomePage data={data}/>}/><Route path="/about" element={<AboutPage data={data}/>}/><Route path="/portfolio" element={<PortfolioPage data={data}/>}/><Route path="/services" element={<ServicesPage/>}/><Route path="/clients" element={<ClientsPage data={data}/>}/><Route path="/contact" element={<ContactPage/>}/><Route path="*" element={<HomePage data={data}/>}/></Routes>;
}
export default function App(){return <PreferencesProvider><BrowserRouter><WebsiteRoutes/></BrowserRouter></PreferencesProvider>;}
