import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowDownRight,
  ArrowRight,
  BadgeCheck,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Crown,
  Facebook,
  FileText,
  GraduationCap,
  Heart,
  Instagram,
  LockKeyhole,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
  UserRound,
  UsersRound,
  X,
  Youtube,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDemo, getCompletionFromDetails, type RegistrationInput, type MatchFilters } from "@/lib/demo-store";
import { MATCH_PROFILES, MEMBERSHIP_PLANS, getPlanAccess, getVisibleProfileIds, type MatchProfile, type MembershipPlan } from "@/lib/ratna-data";

const LOGO_URL = "/ratna-matrimony-logo.webp";
const WEDDING_VIDEO_URL = "/ratna-wedding-hall.mp4";
const WEDDING_POSTER = "/ratna-happy-beginnings.webp";
const EMPTY_MATCH_FILTERS: MatchFilters = { gender: "", minAge: 22, maxAge: 36, religion: "", community: "", location: "" };

export interface MatchSearch {
  gender?: string;
  minAge?: number;
  maxAge?: number;
  religion?: string;
  community?: string;
  location?: string;
}

export type RatnaPageName =
  | "home" | "about" | "how" | "stories" | "contact" | "register" | "login" | "forgot"
  | "complete" | "dashboard" | "profile" | "edit-profile" | "photos" | "preferences" | "matches"
  | "profile-detail" | "shortlisted" | "interests" | "messages" | "membership" | "confirmation"
  | "settings" | "developer-login" | "developer";

const baseButton = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const primaryButton = `${baseButton} bg-primary text-primary-foreground shadow-sm hover:brightness-95`;
const outlineButton = `${baseButton} border border-border bg-background text-foreground hover:bg-accent`;
const quietButton = `${baseButton} text-foreground hover:bg-accent`;
const cardBaseButton = "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-semibold transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const cardOutlineButton = `${cardBaseButton} min-w-0 flex-1 border border-border bg-background text-foreground hover:bg-accent`;
const cardPrimaryButton = `${cardBaseButton} min-w-0 flex-1 bg-primary text-primary-foreground shadow-sm hover:brightness-95 disabled:opacity-70`;

function formatRupees(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-foreground">
      <span>{label}</span>
      {children}
      {hint ? <span className="text-xs font-normal text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
  placeholder = "Choose an option",
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <Field label={label}>
      <Select value={value || "__all__"} onValueChange={(next) => onChange(next === "__all__" ? "" : next)}>
        <SelectTrigger className="h-12 rounded-xl border-border bg-card px-3 text-left">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">{placeholder}</SelectItem>
          {options.map((option) => <SelectItem value={option} key={option}>{option}</SelectItem>)}
        </SelectContent>
      </Select>
    </Field>
  );
}

function SectionTitle({ eyebrow, title, description, centered = false }: { eyebrow: string; title: string; description?: string; centered?: boolean }) {
  return (
    <div className={`mb-9 max-w-2xl ${centered ? "mx-auto text-center" : ""}`}>
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-primary">{eyebrow}</p>
      <h2 className="font-display text-3xl leading-tight text-foreground sm:text-4xl">{title}</h2>
      {description ? <p className="mt-4 text-base leading-7 text-muted-foreground">{description}</p> : null}
    </div>
  );
}

function PageBanner({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <section className="rm-page-banner">
      <div className="mx-auto max-w-7xl px-5 py-16 text-center sm:px-8 sm:py-20">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-primary">{eyebrow}</p>
        <h1 className="mx-auto max-w-4xl font-display text-4xl leading-tight text-foreground sm:text-5xl">{title}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground">{description}</p>
      </div>
    </section>
  );
}

export function RatnaShell({ children }: { children: ReactNode }) {
  const { currentUser, session, logout } = useDemo();
  const [menuOpen, setMenuOpen] = useState(false);
  const navLinks = [
    ["About", "/about"],
    ["How it works", "/how-it-works"],
    ["Success stories", "/success-stories"],
    ["Membership", "/membership"],
  ] as const;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="rm-topline">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-2 text-[11px] sm:px-8 sm:text-xs">
          <span className="flex items-center gap-2"><Sparkles size={14} /> Thoughtful introductions. Meaningful beginnings.</span>
        </div>
      </div>
      <header className="rm-header sticky top-0 z-40 border-b border-border/70 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link to="/" aria-label="Ratna Matrimony home" className="flex shrink-0 items-center">
            <img src={LOGO_URL} alt="Ratna Matrimony" width={155} height={72} className="h-14 w-auto object-contain sm:h-[4.25rem]" />
          </Link>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
            {navLinks.map(([label, to]) => <Link key={to} to={to} className="text-sm font-medium text-muted-foreground transition hover:text-primary">{label}</Link>)}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            {session?.role === "developer" ? (
              <Link to="/developer" className={quietButton}><Building2 size={16} /> Demo admin</Link>
            ) : currentUser ? (
              <>
                <Link to="/dashboard" className={quietButton}><UserRound size={16} /> My account</Link>
                <Button variant="ghost" className="rounded-full" onClick={logout}>Sign out</Button>
              </>
            ) : (
              <Link to="/login" className={quietButton}>Sign in</Link>
            )}
            <Link to="/register" className={primaryButton}>Register free <ArrowRight size={16} /></Link>
          </div>
          <button type="button" className="rounded-full border border-border p-2.5 lg:hidden" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {menuOpen ? (
          <nav className="rm-mobile-menu border-t border-border bg-white px-5 py-3 lg:hidden" aria-label="Mobile navigation">
            {navLinks.map(([label, to]) => <Link key={to} to={to} onClick={() => setMenuOpen(false)} className="block border-b border-border/60 py-3 text-sm font-medium">{label}</Link>)}
            <div className="flex flex-wrap gap-2 py-4">
              {session?.role === "developer" ? <Link to="/developer" className={outlineButton}>Demo admin</Link> : currentUser ? <Link to="/dashboard" className={outlineButton}>My account</Link> : <Link to="/login" className={outlineButton}>Sign in</Link>}
              <Link to="/register" className={primaryButton}>Register free <ArrowRight size={16} /></Link>
              {currentUser || session?.role === "developer" ? <Button variant="ghost" onClick={() => { logout(); setMenuOpen(false); }}>Sign out</Button> : null}
            </div>
          </nav>
        ) : null}
      </header>
      <main>{children}</main>
      <Footer />
    </div>
  );
}

function Footer() {
  return (
    <footer className="rm-footer">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Link to="/" aria-label="Ratna Matrimony home"><img src={LOGO_URL} alt="Ratna Matrimony" width={160} height={76} className="mb-4 h-16 w-auto object-contain" loading="lazy" /></Link>
          <p className="max-w-sm text-sm leading-6 text-muted-foreground">Thoughtful matchmaking for people who believe the best relationships begin with understanding.</p>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">Frontend demo only. Profiles are fictional; no real messages, emails or payments are processed.</p>
          <div className="mt-5 flex items-center gap-3 text-muted-foreground" aria-label="Social media icons">
            <span className="sr-only">Social channels</span><Instagram size={18} /><Facebook size={18} /><Youtube size={19} />
          </div>
        </div>
        <div>
          <h3 className="mb-4 font-display text-xl">Explore</h3>
          <div className="grid gap-3 text-sm text-muted-foreground">
            <Link to="/about" className="hover:text-primary">About us</Link><Link to="/how-it-works" className="hover:text-primary">How it works</Link><Link to="/success-stories" className="hover:text-primary">Success stories</Link><Link to="/membership" className="hover:text-primary">Membership plans</Link>
          </div>
        </div>
        <div>
          <h3 className="mb-4 font-display text-xl">Your journey</h3>
          <div className="grid gap-3 text-sm text-muted-foreground">
            <Link to="/register" className="hover:text-primary">Create a profile</Link><Link to="/matches" className="hover:text-primary">Browse matches</Link><Link to="/login" className="hover:text-primary">Sign in</Link><Link to="/contact" className="hover:text-primary">Contact</Link>
          </div>
        </div>
        <div>
          <h3 className="mb-4 font-display text-xl">A personal touch</h3>
          <p className="text-sm leading-6 text-muted-foreground">Our demo reflects a family-oriented matchmaking experience with privacy and care at its heart.</p>
          <Link to="/contact" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">Get in touch <ArrowRight size={15} /></Link>
        </div>
      </div>
      <div className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-5 py-5 text-xs text-muted-foreground sm:flex-row sm:px-8">
          <span>© {new Date().getFullYear()} Ratna Matrimony</span>
          <span>Made for meaningful beginnings</span>
        </div>
      </div>
    </footer>
  );
}

export function RatnaPage({ page, profileId, filters }: { page: RatnaPageName; profileId?: string; filters?: MatchSearch }) {
  switch (page) {
    case "home": return <HomePage />;
    case "about": return <AboutPage />;
    case "how": return <HowItWorksPage />;
    case "stories": return <SuccessStoriesPage />;
    case "contact": return <ContactPage />;
    case "register": return <RegisterPage />;
    case "login": return <LoginPage />;
    case "forgot": return <ForgotPasswordPage />;
    case "complete": return <CompleteProfilePage />;
    case "dashboard": return <DashboardPage />;
    case "profile": return <MyProfilePage />;
    case "edit-profile": return <EditProfilePage />;
    case "photos": return <UploadPhotosPage />;
    case "preferences": return <PreferencesPage />;
    case "matches": return <MatchesPage filters={filters ?? {}} />;
    case "profile-detail": return <ProfileDetailsPage profileId={profileId ?? ""} />;
    case "shortlisted": return <ShortlistedPage />;
    case "interests": return <InterestsPage />;
    case "messages": return <MessagesPage />;
    case "membership": return <MembershipPage />;
    case "confirmation": return <SubscriptionConfirmationPage />;
    case "settings": return <SettingsPage />;
    case "developer-login": return <DeveloperLoginPage />;
    case "developer": return <DeveloperDashboardPage />;
    default: return <HomePage />;
  }
}

function HomePage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<MatchFilters>(EMPTY_MATCH_FILTERS);
  const [testimonial, setTestimonial] = useState(0);
  const testimonials = [
    { quote: "The conversations felt thoughtful from the very beginning. We were introduced as people, not just profiles.", name: "Nisha & Karthik", city: "Chennai" },
    { quote: "Our families appreciated the care and patience. The process made it easy to focus on what truly mattered.", name: "Priya & Arvind", city: "Bengaluru" },
    { quote: "A warm, respectful experience that helped two busy people find time for a genuine connection.", name: "Aditi & Sameer", city: "Pune" },
  ];
  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void navigate({ to: "/matches", search: filters });
  };
  const nextTestimonial = (direction: number) => setTestimonial((index) => (index + direction + testimonials.length) % testimonials.length);
  const activeTestimonial = testimonials[testimonial];

  return (
    <>
      <section className="rm-hero relative isolate flex min-h-[760px] items-center justify-center overflow-hidden sm:min-h-[820px]">
        <img src={WEDDING_POSTER} alt="" width={2200} height={1200} fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover" />
        <video className="absolute inset-0 -z-10 size-full object-cover" src={WEDDING_VIDEO_URL} autoPlay muted loop playsInline preload="metadata" poster={WEDDING_POSTER} aria-hidden="true" />
        <div className="rm-hero-overlay absolute inset-0 -z-10" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-36 pt-20 text-center sm:px-8 sm:pb-40">
          <div className="mx-auto mb-5 flex w-fit items-center gap-2 rounded-full border border-white/35 bg-background/10 px-4 py-2 text-xs font-semibold tracking-[0.17em] text-white backdrop-blur-sm"><Sparkles size={14} /> A MORE MEANINGFUL WAY TO MEET</div>
          <h1 className="mx-auto max-w-5xl font-display text-4xl leading-[1.08] text-white sm:text-6xl lg:text-7xl">Find Your Perfect Life Partner <span className="rm-hero-accent">with Ratna Matrimony</span></h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-white/85 sm:text-lg">Where Meaningful Connections Become Lifelong Relationships.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/register" className={`${primaryButton} px-7 py-3.5`}>Register free <ArrowRight size={17} /></Link>
            <Link to="/matches" search={{ gender: "", minAge: 22, maxAge: 36, religion: "", community: "", location: "" }} className={`${baseButton} border border-white/55 bg-white/10 px-7 py-3.5 text-white backdrop-blur-sm hover:bg-white/20`}>Find your match <Search size={16} /></Link>
          </div>
          <div className="rm-search-wrap mx-auto mt-12 max-w-6xl text-left">
            <form onSubmit={search} className="rm-search-card grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-6">
              <SelectField label="Looking for" value={filters.gender} options={["Bride", "Groom"]} onChange={(gender) => setFilters((state) => ({ ...state, gender }))} placeholder="Bride or groom" />
              <SelectField label="Age from" value={String(filters.minAge)} options={Array.from({ length: 22 }, (_, i) => String(i + 18))} onChange={(minAge) => setFilters((state) => ({ ...state, minAge: Number(minAge) || 22 }))} placeholder="Any age" />
              <SelectField label="Age to" value={String(filters.maxAge)} options={Array.from({ length: 27 }, (_, i) => String(i + 24))} onChange={(maxAge) => setFilters((state) => ({ ...state, maxAge: Number(maxAge) || 36 }))} placeholder="Any age" />
              <SelectField label="Religion" value={filters.religion} options={["Hindu", "Muslim", "Christian", "Sikh", "Jain"]} onChange={(religion) => setFilters((state) => ({ ...state, religion }))} placeholder="Any religion" />
              <InputSearch label="Community" value={filters.community} placeholder="e.g. Tamil Iyer" onChange={(community) => setFilters((state) => ({ ...state, community }))} />
              <div className="grid gap-2">
                <InputSearch label="Location" value={filters.location} placeholder="City or country" onChange={(location) => setFilters((state) => ({ ...state, location }))} />
                <Button className="h-12 rounded-xl bg-primary text-primary-foreground" type="submit"><Search size={16} /> Search matches</Button>
              </div>
            </form>
          </div>
          <div className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-xs text-white/75 md:flex"><ArrowDownRight size={15} /> Scroll to explore</div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:py-28">
        <div className="relative">
          <div className="rm-image-frame overflow-hidden rounded-[2rem]">
            <img src="/ratna-welcome-couple.webp" alt="Indian bride and groom at their wedding" width={736} height={920} loading="lazy" className="h-[420px] w-full object-cover object-center sm:h-[520px]" />
          </div>
          <div className="rm-photo-note absolute -bottom-5 right-4 flex items-center gap-3 rounded-2xl px-4 py-3 sm:right-10"><span className="rm-round-icon"><Heart size={18} /></span><span className="text-sm font-semibold">A journey built around you</span></div>
        </div>
        <div className="lg:pl-10">
          <SectionTitle eyebrow="Welcome to Ratna" title="Your Journey to a Beautiful Relationship Begins Here" description="We believe finding a life partner deserves warmth, wisdom and a personal touch. Ratna brings people and families together through thoughtful introductions rooted in shared values." />
          <p className="mb-6 leading-7 text-muted-foreground">Discover a more considered way to meet: profiles that tell a fuller story, preferences that reflect what matters, and room for families to be part of the journey.</p>
          <Link to="/about" className="inline-flex items-center gap-2 font-semibold text-primary">Get to know us <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section className="rm-section-soft py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionTitle eyebrow="A thoughtful process" title="A few simple steps to your next chapter" description="A calm, guided experience that keeps connection at the centre." centered />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: UserRound, title: "Create your profile", text: "Share the details, values and hopes that make your story yours." },
              { icon: FileText, title: "Complete your details", text: "Add the thoughtful context that helps your profile feel like you." },
              { icon: Search, title: "Discover compatible matches", text: "Explore introductions shaped around your preferences." },
              { icon: Heart, title: "Start a conversation", text: "Express interest and take the next step at your own pace." },
            ].map(({ icon: Icon, title, text }, index) => (
              <div key={title} className="rm-step-card">
                <span className="rm-step-number">0{index + 1}</span><div className="rm-round-icon"><Icon size={20} /></div><h3 className="mt-5 font-display text-xl">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4"><SectionTitle eyebrow="Thoughtful introductions" title="A few profiles to begin with" description="Meet people with their own stories, hopes and ways of seeing the world." /><Link to="/matches" search={{ gender: "", minAge: 22, maxAge: 36, religion: "", community: "", location: "" }} className="mb-9 inline-flex items-center gap-2 text-sm font-semibold text-primary">Explore matches <ArrowRight size={16} /></Link></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{MATCH_PROFILES.slice(0, 4).map((profile) => <ProfileCard key={profile.id} profile={profile} />)}</div>
      </section>

      <section className="rm-gallery-section py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionTitle eyebrow="Moments that matter" title="A celebration of togetherness" description="Every lovely beginning is its own story." centered />
          <div className="rm-gallery-grid">
            {[
              ["/ratna-happy-beginnings.webp", "Indian bride and groom holding hands at their wedding"],
              ["/ratna-gallery-rings.png", "A couple holding hands with an engagement ring"],
              ["https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=900&q=80", "A couple celebrating their wedding"],
              ["/ratna-gallery-celebration.webp", "Indian bride and groom celebrating with family and friends"],
            ].map(([src, alt], index) => <div key={src} className={`rm-gallery-tile rm-gallery-tile-${index + 1}`}><img src={src} alt={alt} width={900} height={700} loading="lazy" /><span>Happy beginnings</span></div>)}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_0.85fr] lg:items-center sm:py-24">
        <div><SectionTitle eyebrow="Kind words" title="Love, in their own words" description="A few reflections on what a thoughtful introduction can make possible." /><div className="rm-testimonial-card"><div className="mb-5 flex gap-1 text-brand-gold" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={16} fill="currentColor" />)}</div><blockquote className="font-display text-2xl leading-relaxed text-foreground">“{activeTestimonial?.quote}”</blockquote><div className="mt-7 flex items-center justify-between gap-4"><div><p className="font-semibold">{activeTestimonial?.name}</p><p className="mt-1 text-sm text-muted-foreground">{activeTestimonial?.city}</p></div><div className="flex gap-2"><button className="rm-circle-button" aria-label="Previous testimonial" onClick={() => nextTestimonial(-1)}><ChevronLeft size={18} /></button><button className="rm-circle-button" aria-label="Next testimonial" onClick={() => nextTestimonial(1)}><ChevronRight size={18} /></button></div></div></div><div className="mt-4 flex justify-center gap-2" aria-label={`Testimonial ${testimonial + 1} of ${testimonials.length}`}>{testimonials.map((item, index) => <button key={item.name} aria-label={`Show testimonial ${index + 1}`} aria-pressed={testimonial === index} onClick={() => setTestimonial(index)} className={`h-2 rounded-full transition-all ${testimonial === index ? "w-8 bg-primary" : "w-2 bg-border"}`} />)}</div></div>
        <div className="rm-reasons-panel"><p className="mb-2 text-xs font-bold uppercase tracking-[0.24em] text-primary">The Ratna difference</p><h2 className="font-display text-3xl">More than a match. A better beginning.</h2><div className="mt-7 grid gap-5 sm:grid-cols-2">{[
          [ShieldCheck, "Privacy with care", "Your details are treated with respect."], [Heart, "A personal touch", "A family-minded approach to each introduction."], [BadgeCheck, "Thoughtful profiles", "Space to share a fuller, more honest story."], [MessageCircle, "Guided connection", "A comfortable way to express interest and connect."],
        ].map(([Icon, title, text]) => <div key={String(title)} className="flex gap-3"><span className="rm-reason-icon"><Icon size={18} /></span><div><h3 className="font-semibold">{String(title)}</h3><p className="mt-1 text-sm leading-5 text-muted-foreground">{String(text)}</p></div></div>)}</div></div>
      </section>
      <CallToAction />
    </>
  );
}

function InputSearch({ label, value, placeholder, onChange }: { label: string; value: string; placeholder: string; onChange: (value: string) => void }) {
  return <Field label={label}><Input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="h-12 rounded-xl bg-card" /></Field>;
}

function ProfileCard({ profile }: { profile: MatchProfile }) {
  const { currentUser, toggleShortlist, sendInterest } = useDemo();
  const shortlisted = currentUser?.shortlistedIds.includes(profile.id) ?? false;
  const interested = currentUser?.interestsSent.includes(profile.id) ?? false;
  return (
    <article className="rm-profile-card group overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <Link to="/matches/$profileId" params={{ profileId: profile.id }} className="block">
        <div className="relative overflow-hidden"><img src={profile.photo} alt={`Portrait of ${profile.name}`} width={720} height={760} loading="lazy" className="h-72 w-full object-cover transition duration-500 group-hover:scale-[1.03]" /><span className="rm-profile-id">{profile.id}</span>{profile.verified ? <span className="rm-verified"><BadgeCheck size={14} /> Verified demo</span> : null}</div>
        <div className="px-5 pb-2 pt-4"><div className="flex items-start justify-between gap-3"><h3 className="font-display text-xl">{profile.name}</h3><span className="text-sm font-semibold text-primary">{profile.age}</span></div><p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin size={14} /> {profile.location}</p><p className="mt-3 line-clamp-2 text-sm leading-5 text-muted-foreground">{profile.education} · {profile.occupation}</p><div className="mt-4 flex flex-wrap gap-2"><span className="rm-chip">{profile.religion}</span><span className="rm-chip">{profile.community}</span></div></div>
      </Link>
      <div className="flex gap-2 px-5 pb-5 pt-4"><button type="button" onClick={() => toggleShortlist(profile.id)} aria-pressed={shortlisted} className={cardOutlineButton}><Heart size={14} fill={shortlisted ? "currentColor" : "none"} />{shortlisted ? "Saved" : "Shortlist"}</button><button type="button" onClick={() => sendInterest(profile.id)} disabled={interested} className={cardPrimaryButton}><ArrowRight size={15} />{interested ? "Interest sent" : "Send interest"}</button></div>
    </article>
  );
}

function CallToAction() {
  return <section className="rm-cta mx-5 mb-20 overflow-hidden rounded-[2rem] sm:mx-8"><div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-7 px-6 py-12 text-center sm:px-12 lg:flex-row lg:text-left"><div><p className="text-xs font-bold uppercase tracking-[0.24em] text-white/75">Your story starts here</p><h2 className="mt-3 font-display text-3xl text-white sm:text-4xl">Meet someone who feels like home.</h2></div><Link to="/register" className={`${baseButton} shrink-0 bg-background text-primary hover:bg-background/90`}>Create your free profile <ArrowRight size={16} /></Link></div></section>;
}

function AboutPage() {
  return <><PageBanner eyebrow="Our promise" title="Your Journey to a Beautiful Relationship Begins Here" description="Ratna Matrimony brings a thoughtful, family-oriented approach to finding a life partner." /><section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:items-center"><img src="/ratna-happy-beginnings.webp" alt="Indian bride and groom holding hands at their wedding" width={1200} height={820} loading="lazy" className="h-[420px] w-full rounded-[2rem] object-cover" /><div><SectionTitle eyebrow="A personal approach" title="Connection deserves care" description="The path to a meaningful partnership is personal. We make room for the values, families and hopes that shape each person's journey." /><p className="leading-7 text-muted-foreground">Ratna is built around thoughtful introductions, honest profiles and respect for privacy. This interactive frontend is a fictional demonstration of that experience: browse sample matches, try your profile and explore demo membership plans.</p><div className="mt-7 grid gap-4 sm:grid-cols-2"><div className="rm-mini-value"><Heart size={19} /><strong>People first</strong><span>Shared values, beyond checklists.</span></div><div className="rm-mini-value"><ShieldCheck size={19} /><strong>Privacy minded</strong><span>Care at every step.</span></div></div></div></section><CallToAction /></>;
}

function HowItWorksPage() {
  const steps = [
    ["Register your account", "Create a profile with your basic personal details and contact information."],
    ["Complete your profile", "Add personal, professional, family and partner preference details at your own pace."],
    ["Discover compatible matches", "Browse fictional demo profiles and shortlist the people who interest you."],
    ["Connect with care", "Send a demo interest and see how a thoughtful introduction could begin."],
  ];
  return <><PageBanner eyebrow="The journey" title="A thoughtful process, from hello to heartfelt" description="Four simple steps bring the right details and the right people together." /><section className="mx-auto max-w-5xl px-5 py-16 sm:px-8"><div className="grid gap-5">{steps.map(([title, text], index) => <div key={title} className="rm-how-row"><span className="rm-how-index">0{index + 1}</span><div><h2 className="font-display text-2xl">{title}</h2><p className="mt-2 leading-6 text-muted-foreground">{text}</p></div><ArrowRight className="hidden text-primary sm:block" /></div>)}</div><div className="mt-9 text-center"><Link to="/register" className={primaryButton}>Start your journey <ArrowRight size={16} /></Link></div></section></>;
}

function SuccessStoriesPage() {
  const stories = [
    { names: "Nisha & Karthik", city: "Chennai", image: "photo-1522673607200-164d1b6ce486", text: "A shared love for family gatherings and weekend filter coffee made their first conversation feel easy." },
    { names: "Priya & Arvind", city: "Bengaluru", image: "/ratna-gallery-rings.png", text: "Their families found common ground, and two busy professionals made space for a new beginning." },
    { names: "Aditi & Sameer", city: "Pune", image: "/ratna-happy-beginnings.webp", text: "A thoughtful introduction led to a friendship built on humour, kindness and a shared sense of adventure." },
  ];
  return <><PageBanner eyebrow="Together, beautifully" title="Every love story begins with a conversation" description="These sample stories are fictional, created to show the warmth and care behind a Ratna introduction." /><section className="mx-auto max-w-7xl px-5 py-16 sm:px-8"><div className="grid gap-6 md:grid-cols-3">{stories.map((story) => <article key={story.names} className="overflow-hidden rounded-[1.5rem] border border-border bg-card"><img src={story.image.startsWith("/") ? story.image : `https://images.unsplash.com/${story.image}?auto=format&fit=crop&w=900&q=80`} alt={`Celebration for ${story.names}`} width={900} height={650} loading="lazy" className="h-64 w-full object-cover" /><div className="p-6"><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">A demo story · {story.city}</p><h2 className="mt-2 font-display text-2xl">{story.names}</h2><p className="mt-3 leading-6 text-muted-foreground">{story.text}</p></div></article>)}</div></section></>;
}

function ContactPage() {
  const [sent, setSent] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setSent(true); };
  return <><PageBanner eyebrow="We are here to help" title="Let's start a conversation" description="Share a question or tell us what would make your matchmaking journey feel more comfortable." /><section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]"><div><h2 className="font-display text-3xl">A warm welcome, always.</h2><p className="mt-4 leading-7 text-muted-foreground">Use this sample contact form to explore the experience. Submissions are only shown in this browser session; they are not emailed or sent to a team.</p><div className="mt-7 grid gap-4"><div className="rm-contact-note"><MessageCircle size={19} /><span><strong>Personal support</strong><br />A considerate, family-minded approach.</span></div><div className="rm-contact-note"><ShieldCheck size={19} /><span><strong>Private by design</strong><br />Your demo details stay in this browser.</span></div></div></div><form onSubmit={submit} className="rm-form-card grid gap-5">{sent ? <div role="status" className="rm-success-box"><CheckCircle2 size={20} /><span>Your demo message has been recorded on this page only. No email was sent.</span></div> : null}<Field label="Your name"><Input required placeholder="Your name" className="h-12 rounded-xl" /></Field><Field label="Email address"><Input required type="email" placeholder="you@example.com" className="h-12 rounded-xl" /></Field><Field label="How can we help?"><textarea required rows={5} className="rounded-xl border border-input bg-background px-3 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="Tell us a little about your question" /></Field><Button type="submit" className="w-fit rounded-full px-6">Send demo message <ArrowRight size={16} /></Button></form></section></>;
}

interface RegistrationDraft extends Omit<RegistrationInput, "age" | "password" | "cvName"> {
  age: string;
}

const INITIAL_REGISTRATION: RegistrationDraft = {
  fullName: "", age: "", gender: "Female", dateOfBirth: "", religion: "Hindu", community: "", subCaste: "", maritalStatus: "Never married", height: "", city: "", state: "", country: "India", education: "", occupation: "", company: "", income: "", mobile: "", whatsapp: "", email: "", creator: "Self",
};

function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useDemo();
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<RegistrationDraft>(INITIAL_REGISTRATION);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const update = <K extends keyof RegistrationDraft>(key: K, value: RegistrationDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const nextStep = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setError(""); if (step < 4) setStep((current) => current + 1); };
  const previousStep = () => { setError(""); setStep((current) => Math.max(1, current - 1)); };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!terms) { setError("Please accept the demo terms to continue."); return; }
    if (password !== confirmPassword) { setError("Your passwords do not match."); return; }
    if (password.length < 6) { setError("Choose a password with at least 6 characters for this demo account."); return; }
    setBusy(true);
    try {
      await register({ ...draft, age: Number(draft.age), password, cvName: cvFile?.name ?? null }, cvFile);
      void navigate({ to: "/matches", search: { gender: "", minAge: 22, maxAge: 36, religion: "", community: "", location: "" } });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Registration could not be completed.");
      setBusy(false);
    }
  };
  const input = (key: keyof RegistrationDraft, label: string, type = "text", required = true, placeholder = "") => (
    <Field label={label}><Input required={required} type={type} value={String(draft[key])} onChange={(event) => update(key, event.target.value)} placeholder={placeholder} className="h-12 rounded-xl" /></Field>
  );

  return <section className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[0.72fr_1.28fr] lg:py-16">
    <aside className="rm-register-aside"><p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">Your next chapter</p><h1 className="mt-3 font-display text-4xl leading-tight">Create Your Matrimony Account</h1><p className="mt-4 leading-7 text-muted-foreground">A little about you helps us begin with thoughtful, relevant introductions.</p><div className="mt-8 grid gap-4">{["Basic information", "Education & occupation", "Contact information", "Optional biodata"].map((label, index) => <div key={label} className={`rm-progress-step ${step === index + 1 ? "is-active" : step > index + 1 ? "is-done" : ""}`}><span>{step > index + 1 ? <Check size={16} /> : `0${index + 1}`}</span><strong>{label}</strong></div>)}</div><p className="mt-8 text-xs leading-5 text-muted-foreground">Demo note: use fictional details. Uploaded document contents are kept only in the current browser session.</p></aside>
    <div className="rm-form-card">
      <div className="mb-7 flex items-center justify-between gap-4"><div><p className="text-sm font-semibold text-primary">Step {step} of 4</p><h2 className="mt-1 font-display text-2xl">{["Your basic details", "Education & occupation", "How we can reach you", "Upload your matrimonial biodata"][step - 1]}</h2></div><div className="rm-step-progress" aria-label={`Step ${step} of 4`}><span style={{ width: `${step * 25}%` }} /></div></div>
      {error ? <div role="alert" className="rm-error-box mb-5">{error}</div> : null}
      {step < 4 ? <form onSubmit={nextStep} className="grid gap-5 sm:grid-cols-2">
        {step === 1 ? <>
          {input("fullName", "Full name", "text", true, "Your full name")}{input("age", "Age", "number", true, "e.g. 28")}
          <SelectField label="Gender" value={draft.gender} options={["Female", "Male"]} onChange={(v) => update("gender", v as RegistrationDraft["gender"])} />
          {input("dateOfBirth", "Date of birth", "date")}
          <SelectField label="Religion" value={draft.religion} options={["Hindu", "Muslim", "Christian", "Sikh", "Jain", "Other"]} onChange={(v) => update("religion", v)} />{input("community", "Caste / community", "text", true, "Your community")}
          {input("subCaste", "Sub-caste (optional)", "text", false)}<SelectField label="Marital status" value={draft.maritalStatus} options={["Never married", "Divorced", "Widowed", "Awaiting Divorce"]} onChange={(v) => update("maritalStatus", v)} />
          {input("height", "Height", "text", true, "e.g. 5' 4\"")}{input("city", "Current city", "text", true, "City")}{input("state", "State", "text", true, "State")}{input("country", "Country", "text", true, "Country")}
        </> : step === 2 ? <>
          {input("education", "Education qualification", "text", true, "Degree or qualification")}{input("occupation", "Occupation", "text", true, "Your profession")}{input("company", "Company / business name (optional)", "text", false)}{input("income", "Annual income (optional)", "text", false, "Optional")}
        </> : <>
          {input("mobile", "Mobile number", "tel", true, "+91")}{input("whatsapp", "WhatsApp number (optional)", "tel", false)}{input("email", "Email address", "email", true, "you@example.com")}
          <SelectField label="Profile created by" value={draft.creator} options={["Self", "Parents", "Sibling", "Relative"]} onChange={(v) => update("creator", v)} />
          <Field label="Password"><Input required type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 rounded-xl" /></Field><Field label="Confirm password"><Input required type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="h-12 rounded-xl" /></Field>
        </>}
        <div className="col-span-full mt-2 flex justify-between gap-3"><Button type="button" variant="outline" className="rounded-full" onClick={previousStep} disabled={step === 1}>Back</Button><Button type="submit" className="rounded-full px-6">Continue <ArrowRight size={16} /></Button></div>
      </form> : <form onSubmit={submit} className="grid gap-5">
        <p className="max-w-2xl leading-6 text-muted-foreground">Already have your matrimonial CV? Upload it here so our matchmaking team can understand your profile better. Upload is optional for this demo.</p>
        <label className="rm-upload-zone"><Upload size={24} /><strong>{cvFile ? cvFile.name : "Drop your biodata here or browse files"}</strong><span>PDF, DOC or DOCX · Optional</span><input type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="sr-only" onChange={(event) => setCvFile(event.target.files?.[0] ?? null)} /></label>
        {cvFile ? <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3"><div className="flex min-w-0 items-center gap-3"><FileText size={20} className="shrink-0 text-primary" /><span className="truncate text-sm">{cvFile.name}</span></div><Button type="button" variant="ghost" onClick={() => setCvFile(null)}>Remove</Button></div> : null}
        <label className="flex items-start gap-3 text-sm leading-5"><input type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)} className="mt-1 size-4 accent-primary" /><span>I agree to the demo terms and understand this experience does not process real payments, emails or external sign-in.</span></label>
        <div className="flex flex-wrap justify-between gap-3"><Button type="button" variant="outline" className="rounded-full" onClick={previousStep}>Back</Button><Button type="submit" className="rounded-full px-6" disabled={busy}>{busy ? "Creating your profile…" : "Submit registration"} <ArrowRight size={16} /></Button></div>
      </form>}
    </div>
  </section>;
}

function LoginPage() {
  const navigate = useNavigate();
  const { login, enterDemoUser } = useDemo();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const submit = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setError(""); const success = await login(identifier, password); if (success) void navigate({ to: "/dashboard" }); else setError("We couldn't match those demo sign-in details. Try your registered email or mobile, or use the demo account."); };
  return <section className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-8 lg:grid-cols-2 lg:items-center lg:py-20"><div className="rm-login-art"><p className="text-xs font-bold uppercase tracking-[0.24em] text-white/80">Welcome back</p><h1 className="mt-4 font-display text-4xl leading-tight text-white sm:text-5xl">Your next chapter is waiting.</h1><p className="mt-5 max-w-md leading-7 text-white/80">Sign in to continue exploring your Ratna Matrimony demo profile and matches.</p><div className="mt-8 flex items-center gap-3 rounded-2xl border border-white/20 bg-background/10 p-4 text-sm text-white/90"><ShieldCheck size={20} /> Your demo data stays in this browser.</div></div><div className="rm-form-card mx-auto w-full max-w-lg"><p className="text-xs font-bold uppercase tracking-[0.22em] text-primary">Member sign in</p><h2 className="mt-2 font-display text-3xl">Sign in to Ratna</h2><p className="mt-2 text-sm text-muted-foreground">Use the email or mobile and password from your local demo registration.</p>{error ? <div role="alert" className="rm-error-box mt-5">{error}</div> : null}<form onSubmit={submit} className="mt-6 grid gap-5"><Field label="Email or mobile number"><Input required value={identifier} onChange={(event) => setIdentifier(event.target.value)} autoComplete="username" className="h-12 rounded-xl" /></Field><Field label="Password"><Input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" className="h-12 rounded-xl" /></Field><div className="flex items-center justify-between gap-3 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="size-4 accent-primary" /> Remember me</label><Link to="/forgot-password" className="font-semibold text-primary">Forgot password?</Link></div><Button type="submit" className="h-12 rounded-full">Sign in <ArrowRight size={16} /></Button></form><div className="rm-divider my-6"><span>or try the demo</span></div><Button variant="outline" className="w-full rounded-full" onClick={() => { enterDemoUser(); void navigate({ to: "/dashboard" }); }}>Continue as demo member</Button><p className="mt-6 text-center text-sm text-muted-foreground">New to Ratna? <Link to="/register" className="font-semibold text-primary">Register free</Link></p></div></section>;
}

function ForgotPasswordPage() {
  const { resetPassword } = useDemo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const submit = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setError(""); const done = await resetPassword(email, password); if (done) setMessage("Your password has been updated in this browser-only demo."); else setError("No local demo account was found with that email address."); };
  return <section className="mx-auto max-w-xl px-5 py-16 sm:px-8"><div className="rm-form-card"><span className="rm-round-icon"><LockKeyhole size={20} /></span><h1 className="mt-5 font-display text-3xl">Reset your demo password</h1><p className="mt-3 leading-6 text-muted-foreground">This local demo has no email delivery. Enter the email on your registered demo profile and choose a new password.</p>{message ? <div role="status" className="rm-success-box mt-5"><CheckCircle2 size={20} />{message}</div> : null}{error ? <div role="alert" className="rm-error-box mt-5">{error}</div> : null}<form onSubmit={submit} className="mt-6 grid gap-5"><Field label="Email address"><Input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="h-12 rounded-xl" /></Field><Field label="New password"><Input required minLength={6} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 rounded-xl" /></Field><Button type="submit" className="rounded-full">Update password</Button></form><Link to="/login" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"><ChevronLeft size={16} /> Back to sign in</Link></div></section>;
}

function MembershipLimitDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="rounded-3xl sm:max-w-lg"><DialogHeader><div className="rm-round-icon mb-3"><Crown size={20} /></div><DialogTitle className="font-display text-2xl">Unlock More Matches with Ratna Matrimony</DialogTitle><DialogDescription className="text-base leading-6">Subscribe to view more matching profiles. Choose a membership plan to unlock more profiles, contact details and messages.</DialogDescription></DialogHeader><DialogFooter className="mt-3 flex-col gap-2 sm:flex-col"><Link to="/membership" className={`${primaryButton} w-full`}>Explore membership plans <ArrowRight size={16} /></Link><Button variant="ghost" className="w-full" onClick={() => onOpenChange(false)}>Maybe later</Button></DialogFooter><p className="text-center text-xs text-muted-foreground">Demo only · No payment will be taken</p></DialogContent></Dialog>;
}

function MatchesPage({ filters: initialFilters }: { filters: MatchSearch }) {
  const navigate = useNavigate();
  const { currentUser, openProfile } = useDemo();
  const [filters, setFilters] = useState<MatchFilters>({ ...EMPTY_MATCH_FILTERS, ...initialFilters, minAge: initialFilters.minAge ?? EMPTY_MATCH_FILTERS.minAge, maxAge: initialFilters.maxAge ?? EMPTY_MATCH_FILTERS.maxAge });
  const [limitOpen, setLimitOpen] = useState(false);
  useEffect(() => setFilters({ ...EMPTY_MATCH_FILTERS, ...initialFilters, minAge: initialFilters.minAge ?? 22, maxAge: initialFilters.maxAge ?? 36 }), [initialFilters.gender, initialFilters.minAge, initialFilters.maxAge, initialFilters.religion, initialFilters.community, initialFilters.location]);
  const access = getPlanAccess(currentUser?.membershipPlanId);
  const visibleIds = useMemo(() => getVisibleProfileIds(currentUser?.membershipPlanId, currentUser?.profileId), [currentUser?.membershipPlanId, currentUser?.profileId]);
  const results = useMemo(() => MATCH_PROFILES.filter((profile) => {
    if (currentUser?.profileId === profile.id) return false;
    if (filters.gender && profile.gender !== filters.gender) return false;
    if (profile.age < filters.minAge || profile.age > filters.maxAge) return false;
    if (filters.religion && profile.religion !== filters.religion) return false;
    if (filters.community && !profile.community.toLowerCase().includes(filters.community.toLowerCase())) return false;
    if (filters.location && !profile.location.toLowerCase().includes(filters.location.toLowerCase())) return false;
    return true;
  }), [currentUser?.profileId, filters]);
  const visibleResults = results.filter((profile) => visibleIds.includes(profile.id));
  const lockedResults = results.filter((profile) => !visibleIds.includes(profile.id));
  const applyFilters = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void navigate({ to: "/matches", search: filters }); };
  const view = (profile: MatchProfile) => { if (!openProfile(profile.id)) { setLimitOpen(true); return; } void navigate({ to: "/matches/$profileId", params: { profileId: profile.id } }); };

  return <>
    <PageBanner eyebrow="Thoughtful introductions" title="Meet people who share your values" description="Browse fictional sample profiles and refine your search to find a more thoughtful fit." />
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <form onSubmit={applyFilters} className="rm-filter-panel grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <SelectField label="Looking for" value={filters.gender} options={["Bride", "Groom"]} onChange={(gender) => setFilters((state) => ({ ...state, gender }))} placeholder="Anyone" />
        <SelectField label="Age from" value={String(filters.minAge)} options={Array.from({ length: 22 }, (_, i) => String(i + 18))} onChange={(minAge) => setFilters((state) => ({ ...state, minAge: Number(minAge) || 22 }))} />
        <SelectField label="Age to" value={String(filters.maxAge)} options={Array.from({ length: 27 }, (_, i) => String(i + 24))} onChange={(maxAge) => setFilters((state) => ({ ...state, maxAge: Number(maxAge) || 36 }))} />
        <SelectField label="Religion" value={filters.religion} options={["Hindu", "Muslim", "Christian", "Sikh", "Jain"]} onChange={(religion) => setFilters((state) => ({ ...state, religion }))} placeholder="Any religion" />
        <InputSearch label="Community" value={filters.community} placeholder="Any community" onChange={(community) => setFilters((state) => ({ ...state, community }))} />
        <div className="grid gap-2">
          <InputSearch label="Location" value={filters.location} placeholder="Any location" onChange={(location) => setFilters((state) => ({ ...state, location }))} />
          <Button type="submit" className="h-12 rounded-xl"><Search size={16} /> Update matches</Button>
        </div>
      </form>
      <div className="my-8 flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Your discovery</p><h2 className="mt-1 font-display text-2xl">{results.length} compatible demo profiles</h2></div>
        {currentUser ? (
          access.isPaid
            ? <p className="text-sm text-muted-foreground"><span className="inline-flex items-center gap-1 text-primary"><Crown size={15} /> {access.planName} membership active</span> · Up to {access.visibleProfiles} profiles, contacts and messages unlocked</p>
            : <p className="text-sm text-muted-foreground">Free plan · Showing {visibleResults.length} of {results.length} matches</p>
        ) : <Link to="/register" className="text-sm font-semibold text-primary">Create a profile to save matches</Link>}
      </div>
      {results.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleResults.map((profile) => <div key={profile.id} className="grid gap-2"><ProfileCard profile={profile} /><Button variant="outline" className="rounded-full" onClick={() => view(profile)}>View complete profile <ArrowRight size={15} /></Button></div>)}
        {lockedResults.length ? <>
          <div className="col-span-full rounded-2xl border border-dashed border-primary/40 bg-secondary/40 p-6 text-center sm:p-8">
            <span className="rm-round-icon mx-auto"><LockKeyhole size={20} /></span>
            <h3 className="mt-4 font-display text-2xl">{lockedResults.length} more profiles matching your search</h3>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{currentUser ? "Subscribe to view more matching profiles. Your plan decides how many profiles, contacts and messages you can use." : "Register free to view two profiles, then subscribe to see more matching profiles, contacts and messages."}</p>
            <Link to={currentUser ? "/membership" : "/register"} className={`${primaryButton} mt-5`}>{currentUser ? "View subscription plans" : "Register free"} <ArrowRight size={16} /></Link>
          </div>
          {lockedResults.map((profile) => <LockedProfileCard key={profile.id} profile={profile} onUnlock={() => setLimitOpen(true)} />)}
        </> : null}
      </div> : <div className="rm-empty-state"><Search size={24} /><h3 className="mt-4 font-display text-2xl">No profiles fit those filters just yet</h3><p className="mt-2 text-muted-foreground">Try broadening your age, community or location choices.</p></div>}
    </section>
    <MembershipLimitDialog open={limitOpen} onOpenChange={setLimitOpen} />
  </>;
}

function LockedProfileCard({ profile, onUnlock }: { profile: MatchProfile; onUnlock: () => void }) {
  return <button type="button" onClick={onUnlock} aria-label="Locked profile. Subscribe to unlock." className="rm-profile-card group relative overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm">
    <div className="relative overflow-hidden">
      <img src={profile.photo} alt="" aria-hidden="true" width={720} height={760} loading="lazy" className="h-72 w-full scale-110 select-none object-cover blur-md" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/45 px-5 text-center">
        <span className="rm-round-icon"><LockKeyhole size={20} /></span>
        <strong className="font-display text-xl">Locked profile</strong>
        <span className="text-xs font-semibold text-muted-foreground">Subscribe to unlock</span>
      </div>
      <span className="rm-profile-id">{profile.id}</span>
    </div>
    <div className="px-5 pb-5 pt-4">
      <h3 className="font-display text-xl">More matches waiting</h3>
      <p className="mt-2 text-sm leading-5 text-muted-foreground">Choose a membership plan to view this profile with contact details and messages.</p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">View plans <ArrowRight size={15} /></span>
    </div>
  </button>;
}

function ProfileDetailsPage({ profileId }: { profileId: string }) {
  const navigate = useNavigate();
  const { currentUser, openProfile, toggleShortlist, sendInterest } = useDemo();
  const [access, setAccess] = useState<{ id: string; allowed: boolean } | null>(null);
  const profile = MATCH_PROFILES.find((item) => item.id === profileId);
  useEffect(() => { setAccess({ id: profileId, allowed: openProfile(profileId) }); }, [profileId, openProfile]);
  if (!profile) return <PageBanner eyebrow="Profile" title="This profile is not available" description="Return to matches to explore other demo introductions." />;
  if (access?.id !== profileId) return <section className="mx-auto max-w-4xl px-5 py-20 text-center"><div className="rm-loading-mark" /><p className="mt-4 text-muted-foreground">Opening this demo profile…</p></section>;
  const plan = getPlanAccess(currentUser?.membershipPlanId);
  if (!access.allowed) return <section className="mx-auto max-w-3xl px-5 py-16 text-center"><div className="rm-form-card"><span className="rm-round-icon mx-auto"><LockKeyhole size={22} /></span><p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-primary">A little more to discover</p><h1 className="mt-2 font-display text-3xl">Unlock more matching profiles</h1><p className="mt-3 text-muted-foreground">{currentUser ? `Your ${plan.planName} plan lets you view ${plan.visibleProfiles} profiles. Subscribe to a higher plan for more matching profiles, contacts and messages.` : "Register free to view two profiles, then subscribe to see more matching profiles, contacts and messages."}</p><Link to={currentUser ? "/membership" : "/register"} className={`${primaryButton} mt-6`}>{currentUser ? "View subscription plans" : "Register free"} <ArrowRight size={16} /></Link></div></section>;
  const digits = profile.id.replace(/\D/g, "");
  const contactEmail = `${(profile.name.split(" ")[0] ?? profile.name).toLowerCase()}.${profile.id.toLowerCase()}@example.demo`;
  return <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8"><Link to="/matches" search={{ gender: "", minAge: 22, maxAge: 36, religion: "", community: "", location: "" }} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-primary"><ChevronLeft size={16} /> Back to matches</Link><div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]"><div className="overflow-hidden rounded-[2rem]"><img src={profile.photo} alt={`Portrait of ${profile.name}`} width={900} height={1000} className="h-[520px] w-full object-cover" fetchPriority="high" /></div><div className="rm-form-card"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">{profile.id} · {profile.verified ? "Verified demo profile" : "Demo profile"}</p><h1 className="mt-2 font-display text-4xl">{profile.name}, {profile.age}</h1><p className="mt-2 flex items-center gap-2 text-muted-foreground"><MapPin size={16} /> {profile.location}</p></div>{plan.isPaid ? <span className="rm-chip rm-chip-premium"><Crown size={14} /> {plan.planName} member</span> : null}</div><div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">{([["Height", profile.height], ["Religion", profile.religion], ["Community", profile.community], ["Education", profile.education], ["Occupation", profile.occupation], ["Marital status", profile.maritalStatus]] as [string, string][]).map(([label, value]) => <div key={label} className="rm-detail-chip"><span>{label}</span><strong>{value}</strong></div>)}</div><h2 className="mt-8 font-display text-2xl">A little about {profile.name.split(" ")[0]}</h2><p className="mt-3 leading-7 text-muted-foreground">{profile.about}</p><h3 className="mt-6 font-display text-xl">Family</h3><p className="mt-2 leading-6 text-muted-foreground">{profile.family}</p>{plan.isPaid ? <div className="rm-contact-locked mt-6"><Phone size={18} /><span>Demo contact details (simulated, not real)<br /><strong>+91 90000 {digits.slice(-5)}</strong> · <strong>{contactEmail}</strong></span></div> : <div className="rm-contact-locked mt-6"><LockKeyhole size={18} /><span>Contact details are locked on the free plan. <Link to="/membership" className="font-semibold text-primary">Subscribe to view contacts</Link></span></div>}<div className="mt-6 flex flex-wrap gap-3"><Button variant="outline" className="rounded-full" onClick={() => toggleShortlist(profile.id)}><Heart size={16} /> {currentUser?.shortlistedIds.includes(profile.id) ? "Remove shortlist" : "Shortlist"}</Button><Button className="rounded-full" onClick={() => sendInterest(profile.id)}><ArrowRight size={16} /> {currentUser?.interestsSent.includes(profile.id) ? "Interest sent" : "Send interest"}</Button>{plan.isPaid ? <Button variant="outline" className="rounded-full" onClick={() => void navigate({ to: "/messages" })}><MessageCircle size={16} /> Message</Button> : null}</div></div></div><div className="rm-note mt-6"><ShieldCheck size={18} /> This fictional profile is part of the Ratna Matrimony frontend demonstration.</div></section>;
}

function MembershipPage() {
  const { currentUser, activatePlan, resetMembership } = useDemo();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<MembershipPlan | null>(null);
  const [success, setSuccess] = useState("");
  const access = getPlanAccess(currentUser?.membershipPlanId);
  const confirm = () => {
    if (!selected) return;
    if (!currentUser) { void navigate({ to: "/login" }); return; }
    const nextAccess = getPlanAccess(selected.id);
    activatePlan(currentUser.id, selected.id);
    setSuccess(`Congratulations! Your ${selected.name} Membership Has Been Activated Successfully. You can now view up to ${nextAccess.visibleProfiles} matching profiles, their contact details and send messages. This was a demo; no money was charged.`);
    setSelected(null);
  };
  return (
    <>
      <PageBanner
        eyebrow="Choose your next step"
        title="A membership for every journey"
        description="Free members can view two profiles. Subscribe to see more matching profiles, contact details and messages. Every plan is simulated; no money is charged."
      />
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          {currentUser ? (
            <div className="rm-note">
              <Crown size={17} />
              {currentUser.membershipPlanId
                ? `Current demo plan: ${access.planName} · Up to ${access.visibleProfiles} profiles, contacts and messages`
                : `You are on the free plan · ${access.visibleProfiles} profiles visible`}
            </div>
          ) : (
            <div className="rm-note"><ShieldCheck size={17} /> Sign in to activate a demo plan.</div>
          )}
          {currentUser?.membershipPlanId ? (
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => {
                resetMembership(currentUser.id);
                setSuccess("Your demo membership has been reset to free.");
              }}
            >
              Reset demo subscription
            </Button>
          ) : null}
        </div>
        {success ? (
          <div role="status" className="rm-success-box mb-8">
            <CheckCircle2 size={20} className="shrink-0" />
            <div className="flex flex-1 flex-wrap items-center justify-between gap-3">
              <span>{success}</span>
              {currentUser?.membershipPlanId ? (
                <Link to="/matches" search={{ gender: "", minAge: 22, maxAge: 36, religion: "", community: "", location: "" }} className={`${outlineButton} px-4 py-2`}>View unlocked matches <ArrowRight size={15} /></Link>
              ) : null}
            </div>
          </div>
        ) : null}
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">
          {MEMBERSHIP_PLANS.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onChoose={() => {
                setSuccess("");
                setSelected(plan);
              }}
            />
          ))}
        </div>
        <p className="mt-7 text-center text-xs text-muted-foreground">DEMO MEMBERSHIP · All prices and benefits are illustrative. No payment is processed.</p>
      </section>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="rounded-3xl sm:max-w-lg">
          <DialogHeader>
            <div className="rm-round-icon mb-3"><Crown size={20} /></div>
            <DialogTitle className="font-display text-2xl">Confirm your demo subscription</DialogTitle>
            <DialogDescription>Review the plan details before activating your simulated membership.</DialogDescription>
          </DialogHeader>
          {selected ? (
            <div className="rm-confirm-plan">
              <div className="flex items-center justify-between gap-4">
                <strong className="font-display text-2xl">{selected.name}</strong>
                <span className="rm-chip rm-chip-premium">Demo membership</span>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {selected.months} months · Original price <s>{formatRupees(selected.originalPrice)}</s>
              </p>
              <p className="mt-2 text-3xl font-bold text-primary">
                {formatRupees(selected.price)}
                <span className="text-sm font-normal text-muted-foreground"> ({formatRupees(selected.perMonth)} / month)</span>
              </p>
              <div className="rm-note mt-4"><ShieldCheck size={17} /> Unlocks up to {getPlanAccess(selected.id).visibleProfiles} matching profiles, their contact details and unlimited demo messages.</div>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" className="rounded-full" onClick={() => setSelected(null)}>Cancel</Button>
            <Button className="rounded-full" onClick={confirm}>Confirm demo subscription <Check size={16} /></Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function PlanCard({ plan, onChoose }: { plan: MembershipPlan; onChoose: () => void }) {
  const planAccess = getPlanAccess(plan.id);
  const benefits: [string, boolean][] = [
    [`View up to ${planAccess.visibleProfiles} matching profiles`, true],
    ["View contact details of visible profiles", true],
    ["Send unlimited messages", true],
    [plan.contacts, true],
    [plan.livePasses, true],
    ["Stand out from other profiles", plan.standout],
    ["Let matches contact you directly", plan.directContact],
  ];
  return <article className={`rm-plan-card ${plan.tag ? "is-featured" : ""}`}>
    {plan.tag ? <span className="rm-plan-tag">{plan.tag}</span> : null}
    <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">{plan.months} months</p><h2 className="mt-2 font-display text-2xl">{plan.name}</h2><p className="mt-2 text-xs text-muted-foreground">Demo membership</p><div className="mt-6 border-y border-border py-5"><p className="text-sm text-muted-foreground">Original <s>{formatRupees(plan.originalPrice)}</s> <span className="ml-1 rounded-full bg-secondary px-2 py-1 text-[10px] font-bold text-secondary-foreground">85% OFF</span></p><p className="mt-2 text-4xl font-bold tracking-tight text-primary">{formatRupees(plan.price)}</p><p className="mt-1 text-sm text-muted-foreground">{formatRupees(plan.perMonth)} per month</p></div><ul className="my-5 grid gap-3">{benefits.map(([benefit, included]) => <li key={benefit} className={`flex gap-2 text-xs leading-5 ${included ? "text-foreground" : "text-muted-foreground"}`}><span className={`mt-0.5 shrink-0 ${included ? "text-brand-gold" : "text-muted-foreground"}`}>{included ? <Check size={14} /> : <X size={14} />}</span>{benefit}{!included ? " — Not included" : ""}</li>)}</ul><Button onClick={onChoose} className="mt-auto w-full rounded-full">Continue <ArrowRight size={15} /></Button>
  </article>;
}

function SubscriptionConfirmationPage() {
  return <><PageBanner eyebrow="Demo payment step" title="Your subscription confirmation" description="The confirmation happens inside the Membership Plans popup. This page explains the demo-only flow." /><section className="mx-auto max-w-3xl px-5 py-12 sm:px-8"><div className="rm-form-card text-center"><span className="rm-round-icon mx-auto"><CheckCircle2 size={22} /></span><h2 className="mt-5 font-display text-3xl">Nothing is charged here</h2><p className="mx-auto mt-3 max-w-xl leading-7 text-muted-foreground">Choose a plan to review its duration and prices, then confirm a simulated subscription. The membership is saved locally in your browser and can be reset for testing.</p><Link to="/membership" className={`${primaryButton} mt-6`}>Choose a demo plan <ArrowRight size={16} /></Link></div></section></>;
}

function DemoGate({ children, title = "Your Ratna demo account" }: { children: ReactNode; title?: string }) {
  const { currentUser, session, hydrated } = useDemo();
  if (!hydrated) return <section className="mx-auto max-w-3xl px-5 py-20 text-center"><div className="rm-loading-mark" /><p className="mt-4 text-muted-foreground">Preparing your local demo…</p></section>;
  if (!currentUser || session?.role !== "user") return <section className="mx-auto max-w-3xl px-5 py-16 text-center"><div className="rm-form-card"><span className="rm-round-icon mx-auto"><LockKeyhole size={20} /></span><h1 className="mt-5 font-display text-3xl">{title}</h1><p className="mt-3 leading-6 text-muted-foreground">Sign in to view your own local demo profile, or use the demo member option to explore.</p><div className="mt-6 flex flex-wrap justify-center gap-3"><Link to="/login" className={primaryButton}>Sign in <ArrowRight size={16} /></Link><Link to="/register" className={outlineButton}>Register free</Link></div></div></section>;
  return <>{children}</>;
}

function DashboardPage() {
  const { currentUser, session } = useDemo();
  if (!currentUser || session?.role !== "user") return <><PageBanner eyebrow="Your account" title="Welcome to your Ratna dashboard" description="Sign in or try the demo member account to explore your personal dashboard." /><DemoGate /></>;
  const plan = MEMBERSHIP_PLANS.find((item) => item.id === currentUser.membershipPlanId);
  const completion = currentUser.completion;
  const access = getPlanAccess(currentUser.membershipPlanId);
  const visibleCount = Math.min(access.visibleProfiles, MATCH_PROFILES.length - 1);
  return <DemoGate><div className="mx-auto grid max-w-7xl gap-7 px-5 py-10 sm:px-8 lg:grid-cols-[240px_1fr]"><DashboardSidebar active="Dashboard" /><div><div className="rm-welcome-panel"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Your Ratna journey</p><h1 className="mt-2 font-display text-3xl">Welcome, {currentUser.fullName.split(" ")[0]}</h1><p className="mt-2 text-sm text-muted-foreground">Profile ID · {currentUser.profileId}</p></div><Link to="/edit-profile" className={primaryButton}>Edit profile <ArrowRight size={15} /></Link></div><div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Profile completion" value={`${completion}%`} icon={<Sparkles size={18} />} /><StatCard label="Biodata status" value={currentUser.biodataStatus} icon={<FileText size={18} />} /><StatCard label="Membership" value={plan?.name ?? "Free demo"} icon={<Crown size={18} />} /><StatCard label="Matches visible" value={`${visibleCount} profiles`} icon={<UsersRound size={18} />} /></div><div className="mt-7 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]"><section className="rm-dashboard-card"><div className="flex items-center justify-between gap-3"><h2 className="font-display text-2xl">Complete your profile</h2><span className="text-sm font-bold text-primary">{completion}%</span></div><div className="rm-progress-track mt-4"><span style={{ width: `${completion}%` }} /></div><p className="mt-3 text-sm leading-6 text-muted-foreground">Add a few more details so compatible matches can get to know the person behind the profile.</p><Link to="/complete-profile" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">Continue profile <ArrowRight size={15} /></Link>{currentUser.cvStatus === "Not Uploaded" ? <div className="rm-pending-note mt-5"><FileText size={18} /><span>Your Matrimonial Biodata is Pending. Our matchmaking team may contact you for additional information.</span></div> : <div className="rm-success-box mt-5"><CheckCircle2 size={18} /><span>Biodata received in this demo: {currentUser.cvName}</span></div>}</section><section className="rm-dashboard-card"><div className="flex items-center justify-between gap-3"><h2 className="font-display text-2xl">Recent activity</h2><Clock3 size={18} className="text-primary" /></div><div className="mt-5 grid gap-4 text-sm">{[
        ["Profile created", new Date(currentUser.createdAt).toLocaleDateString("en-IN")], [`${currentUser.viewedProfileIds.length} complete profiles viewed`, plan ? `${access.planName} plan` : "Free plan"], [`${currentUser.shortlistedIds.length} profiles shortlisted`, "Your shortlist is ready"], [`${currentUser.interestsSent.length} interests sent`, "Connections begin with a hello"],
      ].map(([label, value]) => <div key={label} className="flex justify-between gap-3 border-b border-border/70 pb-3"><span>{label}</span><span className="text-right text-muted-foreground">{value}</span></div>)}</div></section></div><section className="mt-7"><div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">A good place to start</p><h2 className="mt-1 font-display text-2xl">Suggested for you</h2></div><Link to="/matches" search={{ gender: "", minAge: 22, maxAge: 36, religion: "", community: "", location: "" }} className="text-sm font-semibold text-primary">See all matches <ArrowRight size={15} /></Link></div><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{MATCH_PROFILES.filter((p) => p.id !== currentUser.profileId).slice(0, 3).map((profile) => <ProfileCard key={profile.id} profile={profile} />)}</div></section></div></div></DemoGate>;
}

function DashboardSidebar({ active }: { active: string }) {
  const items = [
    ["Dashboard", "/dashboard", UsersRound], ["My Profile", "/profile", UserRound], ["Edit Profile", "/edit-profile", FileText], ["Upload Photos", "/upload-photos", Camera], ["Partner Preferences", "/partner-preferences", Heart], ["My Matches", "/matches", Search], ["Shortlisted Profiles", "/shortlisted", Star], ["Interests", "/interests", ArrowRight], ["Messages", "/messages", MessageCircle], ["Membership Plans", "/membership", Crown], ["Account Settings", "/settings", LockKeyhole],
  ] as const;
  return <aside className="rm-sidebar"><p className="mb-3 px-3 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Your account</p><nav className="grid gap-1">{items.map(([label, to, Icon]) => <Link key={to} to={to} className={`rm-sidebar-link ${active === label ? "is-active" : ""}`}><Icon size={16} />{label}</Link>)}</nav></aside>;
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return <div className="rm-stat-card"><span className="rm-stat-icon">{icon}</span><p className="mt-4 text-sm text-muted-foreground">{label}</p><p className="mt-1 truncate font-display text-xl">{value}</p></div>;
}

function MyProfilePage() {
  const { currentUser, session } = useDemo();
  return <DemoGate title="Sign in to view your profile"><div className="mx-auto grid max-w-7xl gap-7 px-5 py-10 sm:px-8 lg:grid-cols-[240px_1fr]"><DashboardSidebar active="My Profile" /><div className="rm-dashboard-card"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">My profile · {currentUser?.profileId}</p><h1 className="mt-2 font-display text-3xl">{currentUser?.fullName}</h1><p className="mt-2 text-muted-foreground">{currentUser?.age} · {currentUser?.community} · {currentUser?.city}, {currentUser?.state}</p></div><Link to="/edit-profile" className={outlineButton}>Edit profile</Link></div><div className="mt-7 grid gap-4 sm:grid-cols-2">{[["Religion", currentUser?.religion], ["Marital status", currentUser?.maritalStatus], ["Height", currentUser?.height], ["Education", currentUser?.education], ["Occupation", currentUser?.occupation], ["Profile created by", currentUser?.creator], ["CV status", currentUser?.cvStatus], ["Biodata status", currentUser?.biodataStatus]].map(([label, value]) => <div key={label} className="rm-detail-chip"><span>{label}</span><strong>{value || "Not added yet"}</strong></div>)}</div><div className="rm-note mt-6"><ShieldCheck size={18} /> This sample profile and its contact details are for frontend demonstration only.</div></div></div></DemoGate>;
}

function EditProfilePage() {
  const { currentUser, session, updateUser } = useDemo();
  const [saved, setSaved] = useState(false);
  if (!currentUser || session?.role !== "user") return <DemoGate title="Sign in to edit your profile" />;
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const data = new FormData(event.currentTarget); updateUser(currentUser.id, { fullName: String(data.get("fullName") ?? ""), occupation: String(data.get("occupation") ?? ""), education: String(data.get("education") ?? ""), city: String(data.get("city") ?? ""), state: String(data.get("state") ?? "") }); setSaved(true); };
  return <div className="mx-auto grid max-w-7xl gap-7 px-5 py-10 sm:px-8 lg:grid-cols-[240px_1fr]"><DashboardSidebar active="Edit Profile" /><form onSubmit={submit} className="rm-form-card grid gap-5 sm:grid-cols-2"><div className="col-span-full"><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Profile details</p><h1 className="mt-2 font-display text-3xl">Edit your profile</h1><p className="mt-2 text-sm text-muted-foreground">Changes are saved to this browser-only demo account.</p></div>{saved ? <div role="status" className="rm-success-box col-span-full"><CheckCircle2 size={18} /> Your profile details were updated.</div> : null}<Field label="Full name"><Input name="fullName" required defaultValue={currentUser.fullName} className="h-12 rounded-xl" /></Field><Field label="Occupation"><Input name="occupation" defaultValue={currentUser.occupation} className="h-12 rounded-xl" /></Field><Field label="Education"><Input name="education" defaultValue={currentUser.education} className="h-12 rounded-xl" /></Field><Field label="Current city"><Input name="city" defaultValue={currentUser.city} className="h-12 rounded-xl" /></Field><Field label="State"><Input name="state" defaultValue={currentUser.state} className="h-12 rounded-xl" /></Field><div className="col-span-full flex gap-3"><Button type="submit" className="rounded-full">Save changes <Check size={16} /></Button><Link to="/profile" className={outlineButton}>Cancel</Link></div></form></div>;
}

function CompleteProfilePage() {
  const { currentUser, session, updateUser } = useDemo();
  const [saved, setSaved] = useState(false);
  if (!currentUser || session?.role !== "user") return <DemoGate title="Sign in to complete your profile" />;
  const fields = ["Time of birth", "Place of birth", "Gotra", "Astro status", "Eating habits", "Drinking habits", "Smoking habits", "Hobbies", "Personal introduction", "Education level", "Degree", "Institution", "Professional details", "Father's name", "Father's occupation", "Mother's name", "Mother's occupation", "Family type", "Family status", "Siblings information", "Preferred age", "Preferred height", "Preferred religion", "Preferred caste", "Preferred education", "Preferred occupation", "Preferred location", "Preferred marital status"];
  const completion = getCompletionFromDetails(currentUser.details);
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = new FormData(event.currentTarget); const details = Object.fromEntries(fields.map((label) => [label, String(form.get(label) ?? "")])); updateUser(currentUser.id, { details, completion: getCompletionFromDetails(details) }); setSaved(true); };
  return <div className="mx-auto grid max-w-7xl gap-7 px-5 py-10 sm:px-8 lg:grid-cols-[240px_1fr]"><DashboardSidebar active="Edit Profile" /><div><div className="rm-dashboard-card mb-6"><div className="flex items-center justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Profile completion</p><h1 className="mt-2 font-display text-3xl">Make your story feel complete</h1></div><span className="font-display text-3xl text-primary">{completion}%</span></div><div className="rm-progress-track mt-4"><span style={{ width: `${completion}%` }} /></div>{currentUser.cvStatus === "Not Uploaded" ? <div className="rm-pending-note mt-5"><FileText size={18} /><span>Your Matrimonial Biodata is Pending. Our matchmaking team may contact you for additional information.</span></div> : null}</div><form onSubmit={submit} className="rm-form-card"><div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-2xl">Add personal and partner details</h2><p className="mt-1 text-sm text-muted-foreground">All fields are optional; add only what you are comfortable sharing in this demo.</p></div><Link to="/profile" className={outlineButton}>Preview profile</Link></div>{saved ? <div role="status" className="rm-success-box mb-5"><CheckCircle2 size={18} /> Your profile details were saved.</div> : null}<div className="grid gap-5 sm:grid-cols-2">{fields.map((label) => <Field key={label} label={label}><Input name={label} defaultValue={currentUser.details[label] ?? ""} className="h-12 rounded-xl" /></Field>)}</div><div className="mt-6 flex flex-wrap gap-3"><Button type="submit" className="rounded-full">Save profile details <Check size={16} /></Button><Link to="/upload-photos" className={outlineButton}><Camera size={16} /> Upload photos</Link></div></form></div></div>;
}

function UploadPhotosPage() {
  const { currentUser, session, updateUser } = useDemo();
  const [file, setFile] = useState<File | null>(null);
  const [saved, setSaved] = useState(false);
  if (!currentUser || session?.role !== "user") return <DemoGate title="Sign in to upload profile photos" />;
  const save = () => { updateUser(currentUser.id, { details: { ...currentUser.details, profilePhotoName: file?.name ?? "" } }); setSaved(true); };
  return <div className="mx-auto grid max-w-7xl gap-7 px-5 py-10 sm:px-8 lg:grid-cols-[240px_1fr]"><DashboardSidebar active="Upload Photos" /><div className="rm-form-card"><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">A picture of you</p><h1 className="mt-2 font-display text-3xl">Upload profile photos</h1><p className="mt-3 leading-6 text-muted-foreground">Choose an image to preview in this browser session. Only the filename is saved in your local demo profile; image contents are not stored.</p><label className="rm-upload-zone mt-6"><Camera size={24} /><strong>{file?.name ?? "Choose a profile photo"}</strong><span>JPG, PNG or WebP</span><input type="file" accept="image/*" className="sr-only" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setSaved(false); }} /></label>{file ? <div className="mt-5 flex flex-wrap items-center gap-3"><span className="rm-chip"><FileText size={14} />{file.name}</span><Button variant="ghost" onClick={() => setFile(null)}>Remove</Button></div> : null}{saved ? <div role="status" className="rm-success-box mt-5"><CheckCircle2 size={18} /> Your photo filename is saved in this browser demo.</div> : null}<Button className="mt-6 rounded-full" onClick={save} disabled={!file}>Save photo selection</Button></div></div>;
}

function PreferencesPage() {
  const { currentUser, session, updateUser } = useDemo();
  const [saved, setSaved] = useState(false);
  if (!currentUser || session?.role !== "user") return <DemoGate title="Sign in to set partner preferences" />;
  const preferenceFields = ["Preferred age", "Preferred height", "Preferred religion", "Preferred caste", "Preferred education", "Preferred occupation", "Preferred location", "Preferred marital status"];
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const data = new FormData(event.currentTarget); updateUser(currentUser.id, { details: { ...currentUser.details, ...Object.fromEntries(preferenceFields.map((label) => [label, String(data.get(label) ?? "")])) } }); setSaved(true); };
  return <div className="mx-auto grid max-w-7xl gap-7 px-5 py-10 sm:px-8 lg:grid-cols-[240px_1fr]"><DashboardSidebar active="Partner Preferences" /><form onSubmit={submit} className="rm-form-card"><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">What matters to you</p><h1 className="mt-2 font-display text-3xl">Partner preferences</h1><p className="mt-2 text-sm text-muted-foreground">Tell us what you hope to find. These preferences stay in your demo profile.</p>{saved ? <div role="status" className="rm-success-box mt-5"><CheckCircle2 size={18} /> Your preferences were saved.</div> : null}<div className="mt-6 grid gap-5 sm:grid-cols-2">{preferenceFields.map((label) => <Field label={label} key={label}><Input name={label} defaultValue={currentUser.details[label] ?? ""} className="h-12 rounded-xl" /></Field>)}</div><Button type="submit" className="mt-6 rounded-full">Save preferences</Button></form></div>;
}

function ShortlistedPage() {
  const { currentUser, session } = useDemo();
  if (!currentUser || session?.role !== "user") return <DemoGate title="Sign in to view your shortlist" />;
  const profiles = MATCH_PROFILES.filter((profile) => currentUser.shortlistedIds.includes(profile.id));
  return <div className="mx-auto grid max-w-7xl gap-7 px-5 py-10 sm:px-8 lg:grid-cols-[240px_1fr]"><DashboardSidebar active="Shortlisted Profiles" /><section><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Saved for later</p><h1 className="mt-2 font-display text-3xl">Your shortlist</h1><p className="mt-2 text-sm text-muted-foreground">Profiles you have saved in this browser demo.</p>{profiles.length ? <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{profiles.map((profile) => <ProfileCard key={profile.id} profile={profile} />)}</div> : <div className="rm-empty-state mt-6"><Heart size={24} /><h2 className="mt-4 font-display text-2xl">Your shortlist is ready to begin</h2><p className="mt-2 text-muted-foreground">Browse matches and select Shortlist on profiles you would like to revisit.</p><Link to="/matches" search={{ gender: "", minAge: 22, maxAge: 36, religion: "", community: "", location: "" }} className={`${primaryButton} mt-5`}>Explore matches <ArrowRight size={16} /></Link></div>}</section></div>;
}

function InterestsPage() {
  const { currentUser, session } = useDemo();
  if (!currentUser || session?.role !== "user") return <DemoGate title="Sign in to view your interests" />;
  const sent = MATCH_PROFILES.filter((profile) => currentUser.interestsSent.includes(profile.id));
  const received = MATCH_PROFILES.filter((profile) => profile.id !== currentUser.profileId).slice(0, 2);
  return <div className="mx-auto grid max-w-7xl gap-7 px-5 py-10 sm:px-8 lg:grid-cols-[240px_1fr]"><DashboardSidebar active="Interests" /><section><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">A hello can mean a lot</p><h1 className="mt-2 font-display text-3xl">Interests</h1><div className="mt-6 grid gap-7 lg:grid-cols-2"><div><h2 className="mb-4 font-display text-2xl">Sent by you</h2>{sent.length ? <div className="grid gap-4">{sent.map((profile) => <MiniProfile key={profile.id} profile={profile} label="Interest sent" />)}</div> : <p className="text-sm text-muted-foreground">Interests you send will appear here.</p>}</div><div><h2 className="mb-4 font-display text-2xl">Suggested interests</h2><p className="mb-4 text-xs text-muted-foreground">Fictional suggestions for the demo · not actual user activity</p><div className="grid gap-4">{received.map((profile) => <MiniProfile key={profile.id} profile={profile} label="Suggested" />)}</div></div></div></section></div>;
}

function MiniProfile({ profile, label }: { profile: MatchProfile; label: string }) {
  return <div className="rm-mini-profile"><img src={profile.photo} alt="" width={100} height={100} loading="lazy" /><div className="min-w-0 flex-1"><span className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">{label}</span><h3 className="mt-1 truncate font-display text-lg">{profile.name}</h3><p className="mt-1 truncate text-xs text-muted-foreground">{profile.age} · {profile.community} · {profile.location}</p></div><Link to="/matches/$profileId" params={{ profileId: profile.id }} aria-label={`View ${profile.name}`} className="rm-circle-button"><ArrowRight size={16} /></Link></div>;
}

function MessagesPage() {
  const { currentUser, session, sendMessage } = useDemo();
  const [selectedId, setSelectedId] = useState("");
  if (!currentUser || session?.role !== "user") return <DemoGate title="Sign in to view messages" />;
  const plan = getPlanAccess(currentUser.membershipPlanId);
  const visibleIds = getVisibleProfileIds(currentUser.membershipPlanId, currentUser.profileId);
  const profiles = MATCH_PROFILES.filter((profile) => visibleIds.includes(profile.id));
  const selected = profiles.find((profile) => profile.id === selectedId) ?? profiles[0];
  const allMessages = currentUser.messages ?? [];
  const thread = allMessages.filter((message) => message.profileId === selected?.id);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    sendMessage(selected.id, String(data.get("message") ?? ""));
    form.reset();
  };
  return <div className="mx-auto grid max-w-7xl gap-7 px-5 py-10 sm:px-8 lg:grid-cols-[240px_1fr]"><DashboardSidebar active="Messages" /><section><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Private conversations</p><h1 className="mt-2 font-display text-3xl">Messages</h1>
    {!plan.isPaid ? (
      <div className="rm-empty-state mt-6">
        <LockKeyhole size={25} />
        <h2 className="mt-4 font-display text-2xl">Messages need an active subscription</h2>
        <p className="mt-2 max-w-md text-muted-foreground">Subscribe to view more matching profiles and message them. Every paid plan unlocks unlimited demo messages with the profiles you can see.</p>
        <Link to="/membership" className={`${primaryButton} mt-5`}>View subscription plans <ArrowRight size={16} /></Link>
      </div>
    ) : (
      <>
        <div className="rm-note mt-5"><Crown size={17} /> {plan.planName} plan · You can message {profiles.length} profiles. Messages stay in this browser demo only.</div>
        <div className="mt-5 grid gap-5 lg:grid-cols-[300px_1fr]">
          <div className="grid content-start gap-2">
            {profiles.map((profile) => (
              <button key={profile.id} type="button" onClick={() => setSelectedId(profile.id)} className={`rm-mini-profile w-full text-left ${selected?.id === profile.id ? "ring-2 ring-primary" : ""}`}>
                <img src={profile.photo} alt="" width={100} height={100} loading="lazy" />
                <div className="min-w-0 flex-1"><h3 className="truncate font-display text-lg">{profile.name}</h3><p className="mt-1 truncate text-xs text-muted-foreground">{allMessages.filter((message) => message.profileId === profile.id).length} message(s) · {profile.location}</p></div>
              </button>
            ))}
          </div>
          <div className="rm-form-card flex min-h-[380px] flex-col">
            {selected ? (
              <>
                <div className="flex items-center gap-3 border-b border-border pb-4"><img src={selected.photo} alt="" className="size-12 rounded-full object-cover" /><div><h2 className="font-display text-xl">{selected.name}</h2><p className="text-xs text-muted-foreground">{selected.age} · {selected.occupation} · {selected.location}</p></div></div>
                <div className="flex-1 space-y-3 py-5">
                  {thread.length ? thread.map((message) => <div key={message.id} className="ml-auto max-w-[80%] rounded-2xl bg-primary px-4 py-2 text-sm text-primary-foreground">{message.text}</div>) : <p className="text-sm text-muted-foreground">No messages yet. Send a demo message to start the conversation.</p>}
                </div>
                <form onSubmit={submit} className="flex gap-2 border-t border-border pt-4">
                  <Input name="message" required placeholder={`Message ${selected.name.split(" ")[0]}`} className="h-12 flex-1 rounded-xl" />
                  <Button type="submit" className="h-12 rounded-xl">Send <ArrowRight size={15} /></Button>
                </form>
              </>
            ) : <p className="text-sm text-muted-foreground">No profiles are available to message on this plan.</p>}
          </div>
        </div>
      </>
    )}
  </section></div>;
}

function SettingsPage() {
  const { currentUser, session, logout, resetAllDemoData } = useDemo();
  const navigate = useNavigate();
  if (!currentUser || session?.role !== "user") return <DemoGate title="Sign in to manage your account" />;
  return <div className="mx-auto grid max-w-7xl gap-7 px-5 py-10 sm:px-8 lg:grid-cols-[240px_1fr]"><DashboardSidebar active="Account Settings" /><section className="rm-form-card"><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Account controls</p><h1 className="mt-2 font-display text-3xl">Account settings</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Your account and demo changes are stored in this browser. Sign out to end the current session without deleting your registration.</p><div className="mt-6 grid gap-3 sm:grid-cols-2"><div className="rm-setting-row"><span><strong>Sign out</strong><small>Preserves your registered demo data.</small></span><Button variant="outline" className="rounded-full" onClick={() => { logout(); void navigate({ to: "/login" }); }}>Sign out <ArrowRight size={15} /></Button></div><div className="rm-setting-row"><span><strong>Reset all demo data</strong><small>Removes local demo accounts and returns to sample data.</small></span><Button variant="destructive" className="rounded-full" onClick={() => { resetAllDemoData(); void navigate({ to: "/" }); }}>Reset demo</Button></div></div></section></div>;
}

function DeveloperLoginPage() {
  const { enterDemoDeveloper } = useDemo();
  const navigate = useNavigate();
  return <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8"><div className="rm-form-card text-center"><span className="rm-round-icon mx-auto"><Building2 size={21} /></span><p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-primary">Developer demo access</p><h1 className="mt-2 font-display text-3xl">Open the demo admin dashboard</h1><p className="mx-auto mt-3 max-w-xl leading-6 text-muted-foreground">This frontend-only developer mode is a local role switch for testing the demo. It does not use a real admin account or protect real data.</p><Button className="mt-6 rounded-full" onClick={() => { enterDemoDeveloper(); void navigate({ to: "/developer" }); }}>Enter developer demo <ArrowRight size={16} /></Button><p className="mt-4 text-xs text-muted-foreground">No real administrator credentials are included.</p></div></section>;
}

function DeveloperDashboardPage() {
  const { users, session, enterDemoDeveloper, logout, activatePlan, resetMembership, resetViewCount, resetAllDemoData, cvFiles, subscriptionHistory } = useDemo();
  const [filter, setFilter] = useState("All users");
  const [selectedPlans, setSelectedPlans] = useState<Record<string, string>>({});
  if (session?.role !== "developer") return <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8"><div className="rm-form-card text-center"><span className="rm-round-icon mx-auto"><LockKeyhole size={20} /></span><h1 className="mt-5 font-display text-3xl">Developer access is off</h1><p className="mt-3 text-muted-foreground">Enter the local developer demo mode to review registrations and test membership controls.</p><Button className="mt-6 rounded-full" onClick={enterDemoDeveloper}>Enter developer demo</Button></div></section>;
  const pending = users.filter((user) => user.cvStatus === "Not Uploaded");
  const visibleUsers = users.filter((user) => {
    if (filter === "CV uploaded") return user.cvStatus === "Uploaded";
    if (filter === "CV not uploaded" || filter === "Contact pending") return user.cvStatus === "Not Uploaded";
    if (filter === "Free members") return !user.membershipPlanId;
    if (filter === "Premium members") return Boolean(user.membershipPlanId);
    return true;
  });
  return <section className="mx-auto max-w-[1500px] px-5 py-10 sm:px-8"><div className="rm-admin-header"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Developer demo</p><h1 className="mt-2 font-display text-3xl">Registration dashboard</h1><p className="mt-2 text-sm text-muted-foreground">Local demo data only · {users.length} registered account{users.length === 1 ? "" : "s"}</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" className="rounded-full" onClick={enterDemoDeveloper}>Keep developer mode</Button><Button variant="outline" className="rounded-full" onClick={() => resetAllDemoData()}>Reset all demo data</Button><Button variant="ghost" className="rounded-full" onClick={logout}>Sign out</Button></div></div>{pending.length ? <div className="rm-pending-banner mt-6"><FileText size={20} /><div><strong>New Registration – CV Not Uploaded – Call Required</strong><p className="mt-1 text-sm">{pending.length} demo registration{pending.length === 1 ? "" : "s"} with pending biodata. This is an in-app notification only.</p></div></div> : null}<div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Registered users" value={String(users.length)} icon={<UsersRound size={18} />} /><StatCard label="CV uploaded" value={String(users.filter((u) => u.cvStatus === "Uploaded").length)} icon={<FileText size={18} />} /><StatCard label="Contact pending" value={String(pending.length)} icon={<Phone size={18} />} /><StatCard label="Demo subscriptions" value={String(subscriptionHistory.length)} icon={<Crown size={18} />} /></div><div className="mt-7 flex flex-wrap items-end justify-between gap-4"><div><h2 className="font-display text-2xl">All registrations</h2><p className="mt-1 text-sm text-muted-foreground">Manage fictional demo accounts and simulate membership actions.</p></div><SelectField label="Filter users" value={filter} options={["All users", "CV uploaded", "CV not uploaded", "Free members", "Premium members", "Contact pending"]} onChange={setFilter} /></div><div className="rm-admin-table-wrap mt-4"><table className="rm-admin-table"><thead><tr>{["Profile ID", "Name", "Age", "Religion / community", "Occupation", "Mobile / email", "CV status", "Membership", "Registered", "Actions"].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{visibleUsers.map((user) => <tr key={user.id}><td className="font-mono text-xs">{user.profileId}</td><td><strong>{user.fullName}</strong><small>{user.creator} profile</small></td><td>{user.age}</td><td>{user.religion}<small>{user.community}</small></td><td>{user.occupation}</td><td><a href={`tel:${user.mobile}`} className="font-semibold text-primary">{user.mobile}</a><small>{user.email}</small><a className="rm-wa-link" href={`https://wa.me/${user.whatsapp || user.mobile}`}>WhatsApp</a></td><td><span className={`rm-status ${user.cvStatus === "Uploaded" ? "is-done" : "is-pending"}`}>{user.cvStatus}</span>{user.cvName ? <small>{user.cvName}</small> : <small>Call required</small>}{cvFiles.get(user.id) ? <Button variant="ghost" size="sm" onClick={() => { const file = cvFiles.get(user.id); if (file) window.open(URL.createObjectURL(file), "_blank", "noopener,noreferrer"); }}>Open file</Button> : null}</td><td><span className="font-semibold">{MEMBERSHIP_PLANS.find((plan) => plan.id === user.membershipPlanId)?.name ?? "Free"}</span><div className="mt-2 min-w-40"><Select value={selectedPlans[user.id] ?? "__none__"} onValueChange={(planId) => { setSelectedPlans((current) => ({ ...current, [user.id]: planId })); if (planId !== "__none__") activatePlan(user.id, planId); }}><SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Change plan" /></SelectTrigger><SelectContent><SelectItem value="__none__">Choose plan</SelectItem>{MEMBERSHIP_PLANS.map((plan) => <SelectItem value={plan.id} key={plan.id}>{plan.name} · demo</SelectItem>)}</SelectContent></Select></div></td><td className="whitespace-nowrap">{new Date(user.createdAt).toLocaleDateString("en-IN")}</td><td><div className="flex min-w-48 flex-wrap gap-1"><Button variant="outline" size="sm" onClick={() => resetViewCount(user.id)}>Reset views</Button><Button variant="ghost" size="sm" onClick={() => resetMembership(user.id)}>Reset plan</Button></div></td></tr>)}</tbody></table>{visibleUsers.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No registrations match this filter.</p> : null}</div><div className="mt-7 grid gap-6 lg:grid-cols-2"><section className="rm-dashboard-card"><h2 className="font-display text-2xl">Admin email preview</h2><p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-primary">Simulated · not sent</p>{pending.length ? <div className="rm-email-preview mt-4"><p><strong>Subject:</strong> New Registration – CV Not Uploaded – Call Required</p><p><strong>To:</strong> Demo matchmaking team</p><p className="mt-3">{pending.map((user) => `${user.fullName} · ${user.mobile} · ${user.email} · ${user.religion} · ${user.community} · age ${user.age} · ${user.occupation}`).join("\n")}</p></div> : <p className="mt-4 text-sm text-muted-foreground">No CV-pending registrations at the moment.</p>}</section><section className="rm-dashboard-card"><h2 className="font-display text-2xl">Subscription history</h2><p className="mt-1 text-sm text-muted-foreground">Every membership change below is simulated.</p><div className="mt-4 grid gap-3">{subscriptionHistory.slice(0, 6).map((record) => <div key={record.id} className="flex justify-between gap-3 border-b border-border/70 pb-3 text-sm"><span>{users.find((user) => user.id === record.userId)?.fullName ?? "Demo user"}</span><span className="text-right text-muted-foreground">{record.action} · {MEMBERSHIP_PLANS.find((plan) => plan.id === record.planId)?.name ?? record.planId}</span></div>)}{subscriptionHistory.length === 0 ? <p className="text-sm text-muted-foreground">No demo subscriptions yet.</p> : null}</div></section></div><div className="mt-6 flex flex-wrap gap-3"><Button variant="outline" className="rounded-full" onClick={() => { const user = users[0]; if (user) activatePlan(user.id, "platinum-plus"); }}>Test premium membership</Button><Button variant="outline" className="rounded-full" onClick={() => { const user = users[0]; if (user) { resetMembership(user.id); resetViewCount(user.id); } }}>Test free membership</Button><Link to="/developer-login" className={quietButton}>Developer login page <ArrowRight size={15} /></Link></div></section>;
}

function InputText({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <Field label={label}><Input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="h-12 rounded-xl" /></Field>;
}
