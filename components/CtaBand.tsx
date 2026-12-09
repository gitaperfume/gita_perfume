import { container, ctaRow } from "@/lib/styles";
import { cn } from "@/lib/utils";

/** Dark closing band with a heading, a line of text and buttons (children). */
export default function CtaBand({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section className="bg-[linear-gradient(120deg,#2a231b,#4a3a26)] py-[clamp(48px,7vw,80px)] text-white">
      <div className={cn(container, "flex flex-wrap items-center justify-between gap-6")}>
        <div>
          <h2 className="mb-[0.2em]">{title}</h2>
          <p className="m-0 text-[#e6dccb]">{text}</p>
        </div>
        <div className={cn(ctaRow, "m-0")}>{children}</div>
      </div>
    </section>
  );
}
