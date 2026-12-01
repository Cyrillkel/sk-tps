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
import { pageMetadata } from "@/shared/lib";

export const metadata = pageMetadata({ title: "Монтаж технологических систем предприятий — Техпромстрой", description: "Промышленный монтаж инженерных систем: отопление, водоснабжение, электроснабжение. Работаем по проекту заказчика на промышленных и коммерческих объектах, согласуем смету до работ, сдаём по акту.", path: "/", image: "/images/hero.webp", absoluteTitle: true });

export function HomePage() {
  return (
    <>
      <HomeHero title="Инженерные и технологические системы предприятий" />
      <HomeServices />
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
