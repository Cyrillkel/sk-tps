import { company } from "@/entities/company";
import { pageMetadata } from "@/shared/lib";
import { Breadcrumbs, Container } from "@/shared/ui";

import styles from "./requisites-page.module.css";

export const metadata = pageMetadata({
  title: "Реквизиты компании",
  description: "Реквизиты ООО СК «ТПС»: наименование компании, ИНН, адрес и контакты для связи.",
  path: "/rekvizity/",
});

export function RequisitesPage() {
  return (
    <div className="py-7 sm:py-9">
      <Container>
        <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Контакты", href: "/contacts/" }, { label: "Реквизиты" }]} />
        <header className="mt-10 mb-8 sm:mt-12 sm:mb-10">
          <p className="section-eyebrow">Документы</p>
          <h1 className="section-title">Реквизиты компании</h1>
        </header>
        <dl className={styles.details}>
          <div><dt>Наименование</dt><dd>{company.legalName}</dd></div>
          <div><dt>ИНН</dt><dd>{company.inn}</dd></div>
          <div><dt>Адрес</dt><dd>{company.address}</dd></div>
          <div><dt>Телефон</dt><dd><a href={company.phoneHref}>{company.phone}</a></dd></div>
          <div><dt>Email</dt><dd><a href={`mailto:${company.email}`}>{company.email}</a></dd></div>
        </dl>
      </Container>
    </div>
  );
}
