import { Logo } from '../components/ui.jsx';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen">
      {/* Brand panel (hidden on small screens) */}
      <div className="relative hidden w-1/2 flex-col justify-between bg-brand p-12 text-white lg:flex">
        <Logo to="/" />
        <div>
          <h1 className="max-w-md text-5xl leading-tight text-white">
            The business platform built for Africa's professionals.
          </h1>
          <p className="mt-4 max-w-sm text-white/80">
            Quote, invoice, manage sites, track time, and stay tax-compliant across Nigeria, Ghana, Kenya, South Africa and Rwanda.
          </p>
        </div>
        <p className="text-sm text-white/60">© {new Date().getFullYear()} AfriQuote</p>
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-10 h-56 w-56 rounded-full bg-white/5" />
      </div>

      {/* Form panel */}
      <div className="flex w-full flex-col justify-center px-6 py-10 lg:w-1/2 lg:px-20">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo to="/" />
          </div>
          <h2 className="text-3xl text-ink dark:text-paper">{title}</h2>
          {subtitle && <p className="mt-2 text-sm text-ink-3">{subtitle}</p>}
          <div className="mt-7">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-ink-3">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
