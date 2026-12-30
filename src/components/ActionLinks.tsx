import type { ProjectLink } from "@/data/portfolio";

export const buttonClass =
  "inline-block rounded bg-ink px-[19px] py-3 font-bold text-[#0a0d13] transition-transform duration-150 ease-out-strong active:scale-97";

export default function ActionLinks({ links, project }: { links: ProjectLink[]; project: string }) {
  if (links.length === 0) return null;
  return (
    <div className="mt-4.5 flex flex-wrap items-center gap-x-6 gap-y-3.5">
      {links.map((link, i) => (
        <a
          key={link.href}
          href={link.href}
          target="_blank"
          rel="noopener"
          className={i === 0 ? buttonClass : "font-bold underline decoration-[#8b8a83] underline-offset-[0.24em] hover:decoration-current"}
        >
          {link.label}
          <span className="sr-only"> for {project}, opens in a new tab</span>
        </a>
      ))}
    </div>
  );
}
