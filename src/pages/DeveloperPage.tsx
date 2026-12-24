import { Camera, Github, Instagram, Mail, Linkedin } from 'lucide-react';

const socialLinks = [
  {
    label: 'GitHub',
    href: 'https://github.com/Lakshara-Anand-VV',
    icon: Github,
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/lakshara-anand?utm_source=share_via&utm_content=profile&utm_medium=member_ios',
    icon: Linkedin,
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/_.lakshara.__?cnvx=MXJva2t4b2VudDJhcQ==',
    icon: Instagram,
  },
  {
    label: 'Email',
    href: 'mailto:laksharavofficial@gmail.com',
    icon: Mail,
  },
];

export default function DeveloperPage() {
  return (
    <section className="mx-auto max-w-5xl">
      <div className="mb-8 text-center">
        <span className="inline-flex rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-1.5 text-sm font-semibold text-emerald-300">
          About the creator
        </span>
        <h1 className="section-title mt-4 text-3xl sm:text-4xl">Meet the Developer</h1>
      </div>

      <div className="card grid gap-8 p-6 sm:p-8 md:grid-cols-[minmax(220px,0.8fr)_1.5fr] md:gap-10 md:p-10">
        <div
          role="img"
          aria-label="Developer photo placeholder. Add a photo here later."
          className="flex aspect-square w-full items-center justify-center rounded-3xl border border-dashed border-emerald-400/50 bg-gradient-to-br from-emerald-500/10 via-slate-900 to-violet-500/10 p-6 text-center"
        >
          <div className="flex flex-col items-center gap-3 text-slate-400">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800 text-emerald-300">
              <Camera aria-hidden="true" className="h-8 w-8" />
            </span>
            <span className="font-semibold text-slate-200">Your photo goes here</span>
            <span className="text-sm">Add a photo whenever you’re ready</span>
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <h2 className="text-2xl font-black">Hi, I&apos;m Lakshara! 👋</h2>
          <div className="mt-5 space-y-4 leading-relaxed text-slate-300">
            <p>
              I&apos;m a Computer Science and Engineering student who loves exploring technology,
              creativity, and web development.
            </p>
            <p>
              I created <strong className="text-slate-100">Lakhs of Games</strong> with one simple
              idea: bring people together through fun, friendly competition, and interactive games.
            </p>
            <p>
              I enjoy turning ideas into real digital experiences and building websites that are
              enjoyable, accessible, and easy to use. This project is a reflection of my passion for
              learning, experimenting, and creating something meaningful.
            </p>
            <p>
              For me, Lakhs of Games is more than just a gaming website. It&apos;s a place where
              friends can challenge each other, create memories, and enjoy playing together.
            </p>
          </div>

          <p className="mt-6 text-lg font-bold text-emerald-300">
            Built with curiosity. Designed for fun. Made for everyone! 🎮
          </p>

          <nav aria-label="Developer social links" className="mt-7 flex flex-wrap gap-3">
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label === 'Email' ? 'Email Lakshara' : `Open ${label} profile`}
                title={label}
                target={label === 'Email' ? undefined : '_blank'}
                rel={label === 'Email' ? undefined : 'noreferrer'}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200 transition hover:border-emerald-400/60 hover:bg-emerald-500/10 hover:text-emerald-300 focus-visible:outline-emerald-300"
              >
                <Icon aria-hidden="true" className="h-5 w-5" />
              </a>
            ))}
            <a
              href="mailto:laksharavofficial@gmail.com"
              className="inline-flex min-h-11 items-center rounded-xl px-2 text-sm text-slate-400 transition hover:text-emerald-300"
            >
              laksharavofficial@gmail.com
            </a>
          </nav>
        </div>
      </div>
    </section>
  );
}
