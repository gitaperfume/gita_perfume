import { Button } from "@/components/ui/button";
import { noteBox } from "@/lib/styles";
import { cn } from "@/lib/utils";

/**
 * Shaded box at the end of a list: heading and a line of text on the left, a small button on the right
 * (below the text on phones). `children` is the button's link.
 */
export default function NoteBox({
  title,
  text,
  className,
  children,
}: {
  title: string;
  text: string;
  className?: string;
  children: React.ReactElement;
}) {
  return (
    <aside className={cn(noteBox, className)}>
      <h2 className="col-start-1 m-0 text-[1.6rem]">{title}</h2>
      <p className="col-start-1 m-0 text-ink-muted">{text}</p>
      <Button
        asChild
        size="sm"
        className="col-start-2 row-[1/span_2] max-sm:col-start-1 max-sm:row-auto max-sm:justify-self-start"
      >
        {children}
      </Button>
    </aside>
  );
}
