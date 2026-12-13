import Link from "next/link";
import Logo from "@/components/Logo";
import Image from "next/image";
const STEPS = [
  {
    title: "Report it",
    text: "Pick what is wrong and where. Add a photo if you have one.",
  },
  {
    title: "We find the right team",
    text: "Your report goes to the organization that handles it in your area.",
  },
  {
    title: "Follow it until it is fixed",
    text: "See every update until the report is marked resolved.",
  },
];

export default function AuthShell({
  prompt,
  linkLabel,
  linkHref,
  children,
}: {
  prompt: string;
  linkLabel: string;
  linkHref: string;
  children: React.ReactNode;
}) {
  return (
        <div className="auth-photo relative isolate min-h-screen flex flex-col text-white bg-navy">
      <Image
        src="/images/city-hero.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover -z-20"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(rgba(14,24,40,0.35), rgba(14,24,40,0.6))",
        }}
      />
      <header className="flex items-center justify-between gap-4 px-6 sm:px-10 py-5">
        <Logo light />
        <p className="text-[14px] text-white/90 text-right">
          {prompt}{" "}
          <Link href={linkHref} className="font-bold underline underline-offset-4 hover:no-underline">
            {linkLabel}
          </Link>
        </p>
      </header>

      <main className="flex-1 flex flex-col items-center px-5 py-8 sm:py-12">
        <h2 className="text-center text-[34px] sm:text-[48px] font-extrabold tracking-tight leading-[1.08] max-w-[640px]">
          Report a problem. We get it to the team that fixes it.
        </h2>

        <div className="w-full max-w-[440px] mt-8 bg-paper text-navy rounded-2xl p-7 sm:p-9 shadow-2xl">
          {children}
        </div>

        <section className="w-full max-w-[880px] mt-12 sm:mt-14">
          <h3 className="text-center text-[16px] font-bold text-white/90 mb-6">How it works</h3>
          <ol className="grid sm:grid-cols-3 gap-6">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex sm:flex-col items-start gap-4 sm:gap-3">
                <span className="shrink-0 w-9 h-9 rounded-full bg-white text-navy font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <div>
                  <p className="font-bold text-[17px]">{step.title}</p>
                  <p className="text-[15px] text-white/85 leading-relaxed mt-1">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}