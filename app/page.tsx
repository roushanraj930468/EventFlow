
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Menu,
  Plus,
  Sparkles,
  Ticket,
  Users,
  Zap,
} from "lucide-react";

const events = [
  {
    day: "18",
    month: "DEC",
    title: "The Creative Assembly",
    category: "DESIGN & CULTURE",
    location: "New Delhi, India",
    theme: "bg-[#E8FF78]",
    rotate: "-rotate-3",
  },
  {
    day: "22",
    month: "DEC",
    title: "Future Founders Night",
    category: "NETWORKING",
    location: "Gurugram, India",
    theme: "bg-[#FFB99E]",
    rotate: "rotate-2",
  },
];

const features = [
  {
    number: "01",
    title: "Create without limits.",
    description: "Set up your event, add the details and get everything ready in minutes.",
    icon: CalendarDays,
  },
  {
    number: "02",
    title: "Make it look amazing.",
    description: "Build a beautiful landing page that gives people a reason to show up.",
    icon: Sparkles,
  },
  {
    number: "03",
    title: "Tickets made simple.",
    description: "Create ticket categories, control capacity and manage registrations.",
    icon: Ticket,
  },
  {
    number: "04",
    title: "Know your audience.",
    description: "Keep participant details and registrations organized in one place.",
    icon: Users,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#DAF7EC] text-[#171717]">

      {/* STICKY NAVBAR */}
      <header className="sticky top-0 z-100 w-full border-b border-black/10 bg-[#F7F6F0]/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-19 max-w-7xl items-center justify-between px-6">

          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF5A36] text-white">
              <Zap size={21} fill="currentColor" />
            </div>
            <span className="text-[23px] font-black tracking-[-1.5px]">
              eventflow<span className="text-[#FF5A36]">.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-9 text-[13px] font-semibold md:flex">
            <a href="#features" className="transition hover:text-[#FF5A36]">
              What we do
            </a>
            <a href="#events" className="transition hover:text-[#FF5A36]">
              Discover
            </a>
            <a href="#how-it-works" className="transition hover:text-[#FF5A36]">
              How it works
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden px-3 py-2 text-sm font-bold transition hover:text-[#FF5A36] sm:block"
            >
              Log in
            </Link>

            <Link
              href="/signup"
              className="flex items-center gap-2 rounded-full bg-[#171717] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#FF5A36] sm:text-sm"
            >
              Start creating <ArrowUpRight size={16} />
            </Link>
          </div>
        </nav>
      </header>

      {/* HERO */}
      <section className="relative mx-auto max-w-[1440px] px-5 pb-20 pt-16 md:px-10 md:pb-28 md:pt-24">

        <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-[10px] font-extrabold tracking-[0.15em]">
              <span className="h-2 w-2 rounded-full bg-[#FF5A36]" />
              EVENT MANAGEMENT, REIMAGINED
            </div>

            <h1 className="mt-9 text-[clamp(4rem,8vw,8rem)] font-black leading-[0.84] tracking-[-0.085em]">
              Good
              <br />
              events.
              <br />
              <span className="text-[#FF5A36]">Great</span>
              <br />
              stories<span className="text-[#FF5A36]">.</span>
            </h1>

            <p className="mt-9 max-w-md text-base leading-8 text-[#70706B]">
              Your idea deserves more than a spreadsheet.
              Create beautiful events, welcome your people
              and manage every detail from one place.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="group inline-flex items-center gap-4 rounded-full bg-[#FF5A36] px-7 py-4 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-[#E84B2B]"
              >
                Create your event
                <ArrowRight size={18} className="transition group-hover:translate-x-1" />
              </Link>

              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-full border border-black/15 px-6 py-4 text-sm font-bold transition hover:border-black hover:bg-black hover:text-white"
              >
                Explore platform <ArrowDownRight size={17} />
              </a>
            </div>

            <div className="mt-12 flex items-center gap-4 border-t border-black/10 pt-6">
              <div className="flex -space-x-2">
                <div className="h-9 w-9 rounded-full border-2 border-[#F7F6F0] bg-[#E8B89B]" />
                <div className="h-9 w-9 rounded-full border-2 border-[#F7F6F0] bg-[#A5B7A1]" />
                <div className="h-9 w-9 rounded-full border-2 border-[#F7F6F0] bg-[#D8B9E9]" />
              </div>
              <div>
                <p className="text-xs font-bold">Made for event creators</p>
                <p className="mt-1 text-[10px] text-[#85857F]">
                  From first idea to final attendee.
                </p>
              </div>
            </div>
          </div>

          {/* CREATIVE EVENT VISUAL */}
          <div className="relative mx-auto w-full max-w-[560px] py-8">

            <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-[#E8FF78] blur-[70px]" />

            <div className="relative rounded-[28px] bg-[#E8FF78] p-7 shadow-xl shadow-black/5 md:p-10">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black tracking-[0.2em]">
                  THE NEXT BIG THING
                </span>
                <ArrowUpRight size={20} />
              </div>

              <div className="mt-16">
                <p className="text-xs font-bold tracking-[0.2em]">
                  YOUR EVENT. YOUR RULES.
                </p>
                <h2 className="mt-4 text-6xl font-black leading-[0.85] tracking-[-0.07em] md:text-7xl">
                  MAKE
                  <br />
                  IT
                  <br />
                  HAPPEN<span className="text-[#FF5A36]">.</span>
                </h2>
              </div>

              <div className="mt-14 flex items-end justify-between">
                <div>
                  <p className="text-xs font-bold">18 — 22 DEC 2026</p>
                  <p className="mt-1 text-[10px]">CREATE SOMETHING MEMORABLE</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#171717] text-white">
                  <ArrowUpRight size={23} />
                </div>
              </div>
            </div>

            {/* FLOATING EVENT CARD */}
            <div className="absolute -bottom-5 -left-4 w-[78%] rotate-3 rounded-2xl border border-black/5 bg-white p-4 shadow-2xl sm:-left-10 sm:w-[72%] sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-black tracking-[0.15em] text-[#FF5A36]">
                  EVENT PREVIEW
                </span>
                <span className="rounded-full bg-[#E8FF78] px-3 py-1 text-[9px] font-bold">
                  LIVE
                </span>
              </div>
              <h3 className="mt-4 text-xl font-black tracking-tight">
                Creative Minds
                <br />
                Summit 2026
              </h3>
              <div className="mt-4 flex items-center gap-4 text-[10px] text-[#777]">
                <span className="flex items-center gap-1">
                  <CalendarDays size={12} /> Dec 18
                </span>
                <span className="flex items-center gap-1">
                  <MapPin size={12} /> New Delhi
                </span>
              </div>
            </div>

            <div className="absolute -right-3 bottom-20 hidden rotate-6 rounded-2xl bg-[#FF5A36] p-5 text-white shadow-xl sm:block">
              <Sparkles size={26} />
              <p className="mt-3 text-xs font-black">CREATE.</p>
              <p className="text-xs font-black">CONNECT.</p>
              <p className="text-xs font-black">CELEBRATE.</p>
            </div>

          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="overflow-hidden bg-[#171717] py-5 text-white">
        <div className="flex min-w-max items-center gap-10 px-5 text-sm font-black tracking-[0.16em]">
          <span>CREATE EVENTS</span><span className="text-[#E8FF78]">✳</span>
          <span>BUILD EXPERIENCES</span><span className="text-[#FF5A36]">✳</span>
          <span>BRING PEOPLE TOGETHER</span><span className="text-[#E8FF78]">✳</span>
          <span>MAKE IT HAPPEN</span><span className="text-[#FF5A36]">✳</span>
          <span>CREATE EVENTS</span><span className="text-[#E8FF78]">✳</span>
        </div>
      </div>

      {/* FEATURES */}
      <section id="features" className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 md:py-32">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-black tracking-[0.2em] text-[#FF5A36]">
              THE EVENTFLOW EXPERIENCE
            </p>
            <h2 className="mt-5 text-5xl font-black leading-[0.95] tracking-[-0.07em] md:text-7xl">
              Everything.
              <br />
              <span className="text-[#FF5A36]">In your flow.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-[#777770]">
            Less time managing the details. More time
            creating experiences people remember.
          </p>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.number}
              className="group rounded-[24px] border border-black/10 bg-white p-7 transition duration-300 hover:-translate-y-2 hover:border-[#FF5A36]/40 hover:shadow-xl hover:shadow-black/5"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7F6F0] transition group-hover:bg-[#E8FF78]">
                  <feature.icon size={23} />
                </div>
                <span className="text-xs font-black text-[#B5B5AC]">
                  {feature.number}
                </span>
              </div>
              <h3 className="mt-10 text-xl font-black tracking-tight">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#777770]">
                {feature.description}
              </p>
              <div className="mt-7 flex items-center justify-between">
                <span className="text-[10px] font-black tracking-widest text-[#FF5A36]">
                  DISCOVER
                </span>
                <ArrowUpRight size={17} className="transition group-hover:rotate-45" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* EVENT DISCOVERY */}
      <section id="events" className="bg-[#E8FF78] px-5 py-24 md:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-black tracking-[0.2em]">
                IDEAS WORTH SHOWING UP FOR
              </p>
              <h2 className="mt-5 text-5xl font-black leading-[0.95] tracking-[-0.07em] md:text-7xl">
                Events look
                <br />
                good on you.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-7 text-black/60">
              Create your own event experience.
              Give your audience something to look forward to.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {events.map((event) => (
              <div
                key={event.title}
                className={`${event.theme} ${event.rotate} rounded-[26px] p-7 transition hover:rotate-0 md:p-10`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black tracking-[0.18em]">
                    {event.category}
                  </span>
                  <ArrowUpRight size={21} />
                </div>
                <div className="mt-12 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-black">
                      {event.month} {event.day}
                    </p>
                    <h3 className="mt-3 max-w-xs text-4xl font-black leading-[0.95] tracking-[-0.06em] md:text-5xl">
                      {event.title}
                    </h3>
                  </div>
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-black text-white">
                    <ArrowUpRight size={24} />
                  </div>
                </div>
                <div className="mt-9 flex items-center gap-2 text-xs font-bold">
                  <MapPin size={14} />
                  {event.location}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="px-5 py-24 md:px-10 md:py-32">
        <div className="mx-auto grid max-w-[1440px] gap-14 lg:grid-cols-2">
          <div>
            <p className="text-xs font-black tracking-[0.2em] text-[#FF5A36]">
              SIMPLE. NOT COMPLICATED.
            </p>
            <h2 className="mt-5 text-5xl font-black leading-[0.95] tracking-[-0.07em] md:text-7xl">
              Three steps.
              <br />
              <span className="text-[#FF5A36]">One great event.</span>
            </h2>
            <Link
              href="/signup"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#171717] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#FF5A36]"
            >
              Get started <ArrowRight size={17} />
            </Link>
          </div>

          <div className="space-y-4">
            {[
              ["01", "Create", "Add your event name, date, location and details."],
              ["02", "Customize", "Build your landing page and registration form."],
              ["03", "Publish", "Share your event and manage participant registrations."],
            ].map(([number, title, description]) => (
              <div
                key={number}
                className="flex gap-5 border-b border-black/10 py-7"
              >
                <span className="text-sm font-black text-[#FF5A36]">{number}</span>
                <div>
                  <h3 className="text-2xl font-black">{title}</h3>
                  <p className="mt-2 text-sm leading-7 text-[#777770]">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 pb-20 md:px-10">
        <div className="mx-auto max-w-[1440px] rounded-[30px] bg-[#171717] px-7 py-20 text-center text-white md:px-16">
          <p className="text-xs font-black tracking-[0.2em] text-[#E8FF78]">
            YOUR NEXT CHAPTER STARTS HERE
          </p>
          <h2 className="mx-auto mt-6 max-w-3xl text-5xl font-black leading-[0.95] tracking-[-0.07em] md:text-7xl">
            Dont just host
            <br />
            <span className="text-[#E8FF78]">an event.</span>
            <br />
            Make a moment.
          </h2>
          <Link
            href="/signup"
            className="mt-10 inline-flex items-center gap-3 rounded-full bg-[#FF5A36] px-8 py-4 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-[#E84B2B]"
          >
            Start creating <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-black/10 px-5 py-8 md:px-10">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-5 sm:flex-row">
          <Link href="/" className="text-xl font-black tracking-tight">
            eventflow<span className="text-[#FF5A36]">.</span>
          </Link>
          <p className="text-xs text-[#85857F]">
            © 2026 EventFlow. Make something happen.
          </p>
          <div className="flex gap-6 text-xs font-bold">
            <Link href="/login" className="hover:text-[#FF5A36]">Login</Link>
            <Link href="/signup" className="hover:text-[#FF5A36]">Sign up</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
