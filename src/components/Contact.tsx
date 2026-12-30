import { contactMessage, contacts } from "@/data/portfolio";
import Section from "./Section";
import SectionTitle from "./SectionTitle";

export default function Contact() {
  return (
    <Section as="footer" id="contact" biome="summit" className="pb-[160px]! desk:pb-[185px]!">
      <SectionTitle>Contact Me</SectionTitle>
      <p className="mx-auto mb-6 max-w-[27em] text-balance text-soft desk:mb-8 desk:text-center">{contactMessage}</p>
      <ul>
        {contacts.map((contact) => (
          <li key={contact.label}>
            <a
              href={contact.href}
              {...(contact.href.startsWith("http") && { target: "_blank", rel: "noopener" })}
              className="group grid grid-cols-[28px_1fr] items-center gap-x-4 gap-y-0.5 py-3.5 text-[31px] leading-[1.1] desk:grid-cols-[1fr_auto_1fr] desk:gap-x-6.5 desk:text-[38px]"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-7 fill-ink transition-[fill,scale] duration-250 ease-out-strong group-hover:scale-115 group-hover:fill-gold group-focus-visible:scale-115 group-focus-visible:fill-gold desk:order-2 desk:size-8"
              >
                <path d={contact.icon} />
              </svg>
              <span className="desk:order-1 desk:text-right">{contact.label}</span>
              <span className="col-start-2 text-lg wrap-anywhere text-mid desk:order-3 desk:col-start-auto desk:text-[22px]">
                {contact.text}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
