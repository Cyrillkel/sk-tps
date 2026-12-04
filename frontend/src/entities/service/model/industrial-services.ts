import type { ServiceSlug } from "./service-content";

type IndustrialServiceHighlight = {
  title: string;
  description: string;
  links: readonly {
    label: string;
    serviceSlug: ServiceSlug;
    scopeId?: string;
  }[];
};

/** Ordered by the industrial contract priorities in the supplied recommendations. */
export const industrialServiceHighlights: readonly IndustrialServiceHighlight[] = [
  {
    title: "Монтаж и обвязка технологического оборудования",
    description: "Установка насосов и теплообменников, подключение компрессоров, фильтров, ёмкостей и производственных агрегатов. Замена и переподключение оборудования при модернизации линий.",
    links: [{ label: "Монтаж и обвязка", serviceSlug: "tekhnologicheskie-truboprovody", scopeId: "obvyazka-oborudovaniya" }],
  },
  {
    title: "Технологические трубопроводы",
    description: "Монтаж, ремонт и реконструкция производственных трубопроводов. Назначение линий, материалы и параметры работы определяются проектом заказчика.",
    links: [{ label: "Монтаж трубопроводов", serviceSlug: "tekhnologicheskie-truboprovody", scopeId: "montazh-truboprovodov" }],
  },
  {
    title: "Паропроводы и конденсатопроводы",
    description: "Монтаж паровых и конденсатных линий, замена действующих участков и реконструкция систем производственных объектов.",
    links: [{ label: "Паровые и конденсатные линии", serviceSlug: "tekhnologicheskie-truboprovody", scopeId: "paroprovody-i-kondensatoprovody" }],
  },
  {
    title: "Промышленное водоснабжение и тепловые сети",
    description: "Монтаж и реконструкция водопроводных сетей предприятий, внутренних и наружных тепловых сетей. Ремонт и замена участков трубопроводов.",
    links: [
      { label: "Водоснабжение", serviceSlug: "vodosnabzhenie" },
      { label: "Тепловые сети", serviceSlug: "promyshlennye-sistemy", scopeId: "teplovye-seti" },
    ],
  },
  {
    title: "Кабельные линии, трассы и подключение оборудования",
    description: "Прокладка кабельных линий 0,4 кВ, монтаж лотков и кабельных конструкций. Электроснабжение технологических агрегатов и производственных линий.",
    links: [
      { label: "Кабельные линии", serviceSlug: "elektromontazh", scopeId: "kabelnye-linii" },
      { label: "Кабельные трассы", serviceSlug: "elektromontazh", scopeId: "kabelnye-trassy" },
      { label: "Подключение оборудования", serviceSlug: "elektromontazh", scopeId: "podklyuchenie-oborudovaniya" },
    ],
  },
  {
    title: "Насосное оборудование и реконструкция инженерных систем",
    description: "Монтаж и обвязка насосов, замена оборудования, модернизация сетей и переподключение агрегатов по готовой проектной документации.",
    links: [
      { label: "Насосное оборудование", serviceSlug: "promyshlennye-sistemy", scopeId: "nasosnoe-oborudovanie" },
      { label: "Реконструкция сетей", serviceSlug: "promyshlennye-sistemy", scopeId: "rekonstrukciya-setey" },
    ],
  },
  {
    title: "Теплоизоляция технологических трубопроводов",
    description: "Теплоизоляция новых и действующих участков производственных трубопроводов. Монтаж защитных покрытий по документации заказчика.",
    links: [{ label: "Теплоизоляция трубопроводов", serviceSlug: "teploizolyaciya", scopeId: "teploizolyaciya-truboprovodov" }],
  },
];
