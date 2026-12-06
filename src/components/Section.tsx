import type { ReactNode } from "react";

export const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section id={id} className="mx-auto max-w-5xl px-5 py-20 md:py-28">
    <h2 className="mb-10 font-display text-4xl font-extrabold tracking-tight md:text-5xl">{title}</h2>
    {children}
  </section>
);
