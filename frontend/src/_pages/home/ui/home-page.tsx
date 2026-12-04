import { HomeAbout } from "@/widgets/home-about";
import { HomeAdvantages } from "@/widgets/home-advantages";
import { HomeClients } from "@/widgets/home-clients";
import { HomeCooperation } from "@/widgets/home-cooperation";
import { HomeCredentials } from "@/widgets/home-credentials";
import { HomeFeedback } from "@/widgets/home-feedback";
import { HomeGeography } from "@/widgets/home-geography";
import { HomeHero } from "@/widgets/home-hero";
import { HomeLetters } from "@/widgets/home-letters";
import { HomeProcess } from "@/widgets/home-process";
import { HomeProjects } from "@/widgets/home-projects";
import { HomeReviews } from "@/widgets/home-reviews";
import { HomeServices } from "@/widgets/home-services";
import { IndustrialServices } from "@/widgets/industrial-services";
import { pageMetadata } from "@/shared/lib";

export const metadata = pageMetadata({ title: "Монтаж промышленных инженерных и технологических систем | Техпромстрой", description: "Монтаж, реконструкция и ремонт инженерных систем, технологических трубопроводов и оборудования на промышленных предприятиях. Работаем по готовому проекту заказчика, ТЗ и согласованной смете.", path: "/", image: "/images/hero.webp", absoluteTitle: true });

export function HomePage() {
  return (
    <>
      <HomeHero
        title="Монтаж промышленных инженерных и технологических систем"
        description="Выполняем монтаж, реконструкцию и ремонт инженерных систем, технологических трубопроводов и оборудования на промышленных предприятиях."
        terms="Работаем по готовой проектной документации заказчика, техническому заданию и согласованной смете."
        location="Производства, склады и коммерческая инфраструктура"
      />
      <IndustrialServices />
      <HomeServices
        heading="Основные направления работ"
        description="Монтаж и реконструкция инженерных систем, электромонтажные и теплоизоляционные работы. Ремонт и техническое обслуживание по согласованному составу работ."
      />
      <HomeProjects />
      <HomeAbout />
      <HomeCredentials />
      <HomeCooperation />
      <HomeProcess />
      <HomeGeography />
      <HomeFeedback />
      <HomeAdvantages />
      <HomeLetters />
      <HomeClients />
      <HomeReviews />
    </>
  );
}
