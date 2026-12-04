export const navigationServices = [
  {
    slug: "promyshlennye-sistemy",
    navigationLabel: "Промышленные инженерные системы",
    title: "Монтаж, ремонт и реконструкция промышленных инженерных систем",
    description: "Отопление, водоснабжение, канализация, тепловые сети, вентиляция и сжатый воздух для промышленных объектов.",
    image: "/images/services/industrial.webp",
  },
  {
    slug: "tekhnologicheskie-truboprovody",
    navigationLabel: "Технологические трубопроводы и системы",
    title: "Монтаж, ремонт и реконструкция технологических трубопроводов и систем",
    description: "Технологические трубопроводы, паровые линии, монтаж и обвязка производственного оборудования по проекту заказчика.",
    image: "/images/services/pipelines.webp",
  },
  {
    slug: "elektromontazh",
    navigationLabel: "Электромонтажные и электротехнические работы",
    title: "Электромонтажные и электротехнические работы",
    description: "Электроснабжение предприятий, кабельные линии 0,4 кВ, подключение оборудования, освещение и заземление.",
    image: "/images/services/electrical.webp",
  },
  {
    slug: "teploizolyaciya",
    navigationLabel: "Теплоизоляционные работы",
    title: "Теплоизоляционные работы",
    description: "Теплоизоляция трубопроводов, технологического оборудования, ёмкостей и тепловых сетей. Обшивка защитными покрытиями.",
    image: "/images/services/insulation.webp",
  },
  {
    slug: "servisnoe-obsluzhivanie",
    navigationLabel: "Комплексное сервисное обслуживание",
    title: "Комплексное сервисное обслуживание",
    description: "Техническое обслуживание инженерных систем, ремонт трубопроводов и насосного оборудования, аварийный ремонт и модернизация.",
    image: "/images/services/maintenance.webp",
  },
] as const;

export const services = [
  ...navigationServices,
  {
    slug: "otoplenie",
    navigationLabel: "Отопление",
    title: "Монтаж и обслуживание отопления",
  },
  {
    slug: "vodosnabzhenie",
    navigationLabel: "Водоснабжение",
    title: "Монтаж и ремонт водоснабжения",
  },
  {
    slug: "kanalizaciya",
    navigationLabel: "Канализация",
    title: "Монтаж и реконструкция канализации",
  },
  {
    slug: "paroprovody",
    navigationLabel: "Паропроводы",
    title: "Монтаж и реконструкция паропроводов",
  },
  {
    slug: "pishchevye-truboprovody",
    navigationLabel: "Пищевые трубопроводы",
    title: "Монтаж пищевых трубопроводов",
  },
  {
    slug: "nerzhaveyushchie-truboprovody",
    navigationLabel: "Нержавеющие трубопроводы",
    title: "Монтаж нержавеющих трубопроводов",
  },
] as const;
