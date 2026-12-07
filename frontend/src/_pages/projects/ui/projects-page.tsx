import { engineeringProjects, otherProjects, ProjectCard } from "@/entities/project";
import { pageMetadata } from "@/shared/lib";
import { Breadcrumbs, CardCarousel, Container } from "@/shared/ui";
import { HomeFeedback } from "@/widgets/home-feedback";

export const metadata = pageMetadata({ title: "Выполненные работы: 170+ объектов в Калужской области | Техпромстрой", description: "Объекты Техпромстроя: трубопроводы, тепловые сети, электромонтаж, теплоизоляция на предприятиях Калужской, Тульской и Московской областей. Фото и состав работ по каждому объекту.", path: "/proekty/", absoluteTitle: true });

export function ProjectsPage() {
  return (
    <>
      <section className="detail-hero pb-0" aria-labelledby="projects-page-title">
        <Container>
          <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Наши работы" }]} />
          <p className="section-eyebrow">Работы компании</p>
          <h1 id="projects-page-title" className="detail-title max-w-4xl">Наши работы: инженерные и технологические системы</h1>
          <p className="detail-lead max-w-3xl">Более 170 проектов компании. Ниже представлены работы по монтажу, ремонту и реконструкции: задачи объектов, состав работ и фотографии.</p>
          <nav aria-label="Разделы выполненных работ" className="mt-7 flex flex-wrap gap-3">
            <a href="#engineering-projects" className="catalog-anchor">Инженерные системы</a>
            <a href="#other-projects" className="catalog-anchor">Другие выполненные работы</a>
          </nav>
        </Container>
      </section>
      <section id="engineering-projects" className="detail-section" aria-labelledby="engineering-projects-title">
        <Container><h2 id="engineering-projects-title" className="section-title mb-8 sm:mb-10">Инженерные системы</h2><CardCarousel label="Выполненные работы: инженерные системы" slides={engineeringProjects.map((project) => ({ key: project.slug, content: <ProjectCard project={project} /> }))} /></Container>
      </section>
      <section id="other-projects" className="detail-section border-t border-border" aria-labelledby="other-projects-title">
        <Container><h2 id="other-projects-title" className="section-title mb-8 sm:mb-10">Другие выполненные работы</h2><CardCarousel label="Другие выполненные работы компании" slides={otherProjects.map((project) => ({ key: project.slug, content: <ProjectCard project={project} /> }))} /></Container>
      </section>
      <HomeFeedback />
    </>
  );
}
