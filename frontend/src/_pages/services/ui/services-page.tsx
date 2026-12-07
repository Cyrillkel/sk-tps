import Link from "next/link";

import { company } from "@/entities/company";
import { navigationServices, serviceContent, services } from "@/entities/service";
import { pageMetadata } from "@/shared/lib";
import { Breadcrumbs, Container } from "@/shared/ui";
import { HomeFeedback } from "@/widgets/home-feedback";
import { HomeServices } from "@/widgets/home-services";
import { IndustrialServices } from "@/widgets/industrial-services";

export const metadata = pageMetadata({ title: "Инженерные и технологические системы: монтаж и обслуживание | Техпромстрой", description: "Инженерные и технологические системы предприятий в Калуге и Обнинске. 5 направлений монтажа и обслуживания. СРО, смета до начала работ, гарантия от 1 года, сдача по акту.", path: "/seti/", absoluteTitle: true });

export function ServicesPage() {
  return (
    <>
      <section className="detail-hero pb-0" aria-labelledby="services-page-title">
        <Container>
          <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Услуги" }]} />
          <p className="section-eyebrow">Направления работы</p>
          <h1 id="services-page-title" className="detail-title max-w-4xl">Инженерные и технологические системы предприятий</h1>
          <p className="detail-lead max-w-3xl">Монтаж, ремонт и реконструкция систем предприятий и коммерческих объектов. {company.region}.</p>
        </Container>
      </section>
      <IndustrialServices />
      <HomeServices />
      <section className="detail-section border-t border-border" aria-labelledby="service-types-title">
        <Container>
          <h2 id="service-types-title" className="section-title mb-8">Состав работ по направлениям</h2>
          <div className="scope-grid" data-count={navigationServices.length}>
            {navigationServices.map((service) => {
              const content = serviceContent[service.slug];
              const detailServices = services.filter((item) => serviceContent[item.slug].parentSlug === service.slug);

              return (
                <article key={service.slug} className="scope-card">
                  <h3 className="text-xl font-semibold tracking-tight text-primary">
                    <Link href={`/${service.slug}`} className="hover:text-accent">{service.navigationLabel}</Link>
                  </h3>
                  <ul className="detail-list mt-5">
                    {content.scope.map((section) => <li key={section.title}>{section.title}</li>)}
                  </ul>
                  {detailServices.length > 0 && (
                    <div className="mt-6 border-t border-border pt-5">
                      <p className="mb-3 text-sm font-semibold text-primary">Подробнее об услугах</p>
                      <ul className="grid gap-2 text-sm text-accent">
                        {detailServices.map((item) => (
                          <li key={item.slug}><Link href={`/${item.slug}`} className="inline-flex min-h-11 items-center py-2 underline underline-offset-4 hover:text-accent-hover">{item.navigationLabel}</Link></li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </Container>
      </section>
      <HomeFeedback />
    </>
  );
}
