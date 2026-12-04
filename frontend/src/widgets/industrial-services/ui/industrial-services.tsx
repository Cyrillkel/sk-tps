import Link from "next/link";

import { industrialServiceHighlights } from "@/entities/service";
import { Container } from "@/shared/ui";

export function IndustrialServices() {
  return (
    <section id="industrial-services" aria-labelledby="industrial-services-title" className="detail-section border-t border-border bg-surface">
      <Container>
        <div className="detail-section-heading">
          <h2 id="industrial-services-title" className="section-title">Работы для промышленных предприятий</h2>
          <p className="max-w-2xl text-base leading-relaxed text-muted">
            Монтаж оборудования, трубопроводы, электроснабжение и теплоизоляцию можно объединить в общий состав работ на вашем объекте.
            Работаем по готовой проектной документации заказчика.
          </p>
        </div>
        <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {industrialServiceHighlights.map((service, index) => {
            const featured = index === 0;

            return (
              <li key={service.title} className={featured ? "md:col-span-2 xl:col-span-3" : ""}>
                <article className={`scope-card flex h-full min-w-0 flex-col ${featured ? "border-accent md:flex-row md:items-center md:justify-between md:gap-10" : ""}`}>
                  <div className={featured ? "max-w-3xl" : ""}>
                    <h3 className={`font-semibold tracking-tight text-primary ${featured ? "text-2xl sm:text-3xl" : "text-xl"}`}>{service.title}</h3>
                    <p className="mt-4 text-base leading-relaxed text-muted">{service.description}</p>
                  </div>
                  <ul className={`flex flex-wrap gap-x-5 gap-y-1 ${featured ? "mt-5 md:mt-0 md:shrink-0" : "mt-auto pt-5"}`}>
                    {service.links.map((link) => (
                      <li key={`${link.serviceSlug}:${link.scopeId ?? ""}`}>
                        <Link
                          href={`/${link.serviceSlug}${link.scopeId ? `#${link.scopeId}` : ""}`}
                          className={featured
                            ? "button-brand min-h-12 px-5 text-sm"
                            : "inline-flex min-h-11 items-center py-2 text-sm font-semibold text-accent underline underline-offset-4 hover:text-accent-hover"}
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </article>
              </li>
            );
          })}
        </ol>
        <div className="detail-note mt-8">
          <p>Обсудим монтаж систем и оборудования на вашем объекте.</p>
          <Link href="/contacts" className="inline-flex min-h-11 items-center py-2 font-semibold text-accent hover:text-accent-hover">Обсудить задачу</Link>
        </div>
      </Container>
    </section>
  );
}
