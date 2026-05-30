import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  FileText, Send, HardHat, Clock, Landmark, Wallet, Check, ArrowRight, Menu, X,
} from 'lucide-react';
import { Logo } from '../components/ui.jsx';
import { plansApi } from '../api/services.js';
import { formatCurrency } from '../utils/format.js';

const PROBLEMS = [
  { n: '01', title: 'Chasing payments on WhatsApp', desc: 'Invoices buried in chat threads, no record of who paid what. AfriQuote tracks every invoice, payment, and overdue balance in one place.' },
  { n: '02', title: 'Scope creep eating your profits', desc: '"Just one more thing" from clients costs African professionals an average of 20% of project revenue. Our scope tracker flags every out-of-scope request in real time.' },
  { n: '03', title: 'Tax confusion across borders', desc: 'VAT rates differ across Nigeria, Ghana, Kenya, Rwanda and South Africa. Withholding-tax surprises. Missed deadlines. AfriQuote handles all of it automatically.' },
  { n: '04', title: 'Undercharging for your work', desc: 'Without time tracking, professionals lose track of hours and undercharge by up to 30%. Our live timer and billable-rate calculator show exactly what you\u2019re worth.' },
];

const FEATURES = [
  { icon: FileText, title: 'Quotes & invoices', desc: 'Build detailed quotes with line items and auto-VAT. Convert accepted quotes to invoices in one click.' },
  { icon: Send, title: 'Proposals & pipeline', desc: 'Send tracked proposals, watch view counts and win probability, and move deals through your pipeline.' },
  { icon: HardHat, title: 'Site management', desc: 'Monitor projects, tasks and milestones with live progress, check-ins and field logs.' },
  { icon: Clock, title: 'Time tracking', desc: 'A live timer and manual logging with utilisation reports and a billable-rate calculator.' },
  { icon: Landmark, title: 'Tax centre', desc: 'Auto VAT/WHT calculation and filing deadlines across 5 African tax authorities.' },
  { icon: Wallet, title: 'Cash flow', desc: 'Forecast money in and out, track expenses, and see your business-health score at a glance.' },
];

export default function Landing() {
  const [plans, setPlans] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    plansApi.list().then((d) => setPlans(d.plans || [])).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-paper">
      {/* ── Navbar ── */}
      <header className="sticky top-0 z-40 border-b border-[#e2e6df] bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo to="/" />
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm font-medium text-ink-2 hover:text-brand">Features</a>
            <a href="#pricing" className="text-sm font-medium text-ink-2 hover:text-brand">Pricing</a>
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Link to="/login" className="btn-ghost">Sign In</Link>
            <Link to="/register" className="btn-primary">Sign Up</Link>
          </div>
          <button className="text-ink-2 md:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="Menu">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-[#e2e6df] bg-paper px-6 py-4 md:hidden">
            <a href="#features" onClick={() => setMenuOpen(false)} className="block py-2 text-sm font-medium text-ink-2">Features</a>
            <a href="#pricing" onClick={() => setMenuOpen(false)} className="block py-2 text-sm font-medium text-ink-2">Pricing</a>
            <div className="mt-3 flex gap-2">
              <Link to="/login" className="btn-outline flex-1">Sign In</Link>
              <Link to="/register" className="btn-primary flex-1">Sign Up</Link>
            </div>
          </div>
        )}
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-4xl px-6 py-20 text-center lg:py-28">
          <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand-tint px-3 py-1 text-xs font-bold text-brand-dark">
            Built for Africa's 50 million+ professionals
          </span>
          <h1 className="mt-6 text-5xl leading-[1.05] text-ink lg:text-7xl">
            Run your business.<br />
            <span className="text-brand">The African way.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-ink-2">
            Quote, send proposals, win clients, manage projects, track time, monitor sites, and stay
            tax-compliant — all in one platform built for Naira, Cedis, M-Pesa, and the real challenges
            of doing business across Africa.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/register" className="btn-primary px-6 py-3 text-base">Start for free <ArrowRight size={18} /></Link>
            <a href="#features" className="btn-outline px-6 py-3 text-base">See all features</a>
          </div>
          <p className="mt-4 text-sm text-ink-3">Free forever plan · No card required</p>
        </div>
        <div className="pointer-events-none absolute -right-32 top-10 h-80 w-80 rounded-full bg-brand/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 bottom-0 h-72 w-72 rounded-full bg-amber/10 blur-3xl" />
      </section>

      {/* ── Problems ── */}
      <section className="bg-ink py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand/20 px-3 py-1 text-xs font-bold text-[#5de0b0]">
              The problems we solve
            </span>
            <h2 className="mt-4 text-4xl text-white">Doing business in Africa is hard enough.</h2>
            <p className="mt-3 text-white/60">Your tools shouldn't make it harder.</p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {PROBLEMS.map((p) => (
              <div key={p.n} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:bg-brand/10">
                <p className="font-serif text-3xl text-brand">{p.n}</p>
                <h3 className="mt-3 text-lg font-extrabold text-white">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/50">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand-tint px-3 py-1 text-xs font-bold text-brand-dark">
              Everything in one place
            </span>
            <h2 className="mt-4 text-4xl text-ink">One platform, your whole business.</h2>
            <p className="mt-3 text-ink-2">From the first quote to the final tax filing.</p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-tint text-brand-dark">
                  <Icon size={22} />
                </span>
                <h3 className="mt-4 text-xl">{title}</h3>
                <p className="mt-2 text-sm text-ink-2">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="bg-cream py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand-tint px-3 py-1 text-xs font-bold text-brand-dark">
              Simple pricing
            </span>
            <h2 className="mt-4 text-4xl text-ink">Start free. Upgrade when you grow.</h2>
            <p className="mt-3 text-ink-2">No hidden fees. Cancel anytime.</p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(plans.length ? plans : FALLBACK_PLANS).map((plan, i) => {
              const featured = (plan.slug || plan.planName)?.toLowerCase() === 'pro';
              return (
                <div
                  key={plan._id || plan.planName}
                  className={`relative flex flex-col rounded-2xl border bg-white p-6 shadow-soft ${
                    featured ? 'border-brand ring-2 ring-brand/30' : 'border-[#e2e6df]'
                  }`}
                >
                  {featured && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">
                      Most popular
                    </span>
                  )}
                  <p className="text-xs font-bold uppercase tracking-wide text-ink-3">{plan.planName}</p>
                  <p className="mt-3 text-4xl font-extrabold text-ink">
                    {plan.price === 0 ? 'Free' : formatCurrency(plan.price, plan.currency || 'NGN')}
                  </p>
                  <p className="mb-5 text-sm text-ink-3">
                    {plan.price === 0 ? 'forever' : plan.duration === 0 ? 'one-time' : `per ${plan.duration || 30} days`}
                  </p>
                  <ul className="mb-6 flex-1 space-y-2.5">
                    {(plan.features || []).map((f, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm text-ink-2">
                        <Check size={16} className="mt-0.5 shrink-0 text-brand" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Link to="/register" className={featured ? 'btn-primary w-full' : 'btn-outline w-full'}>
                    Get started
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-4xl text-ink">Ready to run your business the African way?</h2>
          <p className="mt-3 text-ink-2">Join professionals across Nigeria, Ghana, Kenya, Rwanda and South Africa.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="btn-primary px-6 py-3 text-base">Sign Up free</Link>
            <Link to="/login" className="btn-outline px-6 py-3 text-base">Sign In</Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-[#e2e6df] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <Logo to="/" />
          <p className="text-sm text-ink-3">© {new Date().getFullYear()} AfriQuote. Built for Africa's professionals.</p>
        </div>
      </footer>
    </div>
  );
}

// Shown only if the API hasn't responded yet, so the page never looks empty.
const FALLBACK_PLANS = [
  { planName: 'Free', price: 0, features: ['5 quotes / month', '3 active clients', '1 active site'] },
  { planName: 'Lite', price: 10000, currency: 'NGN', duration: 30, features: ['Unlimited quotes', 'Unlimited clients', '3 active sites'] },
  { planName: 'Pro', slug: 'pro', price: 20000, currency: 'NGN', duration: 30, features: ['Everything in Lite', 'Unlimited sites', 'Priority support'] },
  { planName: 'Team', price: 50000, currency: 'NGN', duration: 30, features: ['Everything in Pro', 'Up to 10 team members', 'Audit logs & exports'] },
];
