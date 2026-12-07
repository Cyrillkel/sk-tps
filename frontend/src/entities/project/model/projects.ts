import { portfolioEntries, portfolioPhotos } from "./portfolio";
import { projectContent } from "./project-content";
import importedProjects from "./projects.json";

export type ProjectPhoto = {
  src: string;
  preview: string;
  alt: string;
  width: number;
  height: number;
  previewWidth: number;
  previewHeight: number;
  /** Migration fields: set only for photos imported from sk-tps.ru. */
  originalUrl?: string;
  isGalleryPhoto?: boolean;
  isListingCover?: boolean;
};

export type Project = {
  slug: string;
  title: string;
  /** Migration fields: set only for projects imported from sk-tps.ru. */
  sourceTitle?: string;
  sourceUrl?: string;
  category: string;
  seo: { title: string; description: string };
  description: string;
  paragraphs: readonly string[];
  task: readonly string[];
  location?: string;
  /** Completed works listed on the project page. */
  works?: readonly string[];
  serviceSlugs: readonly string[];
  citySlug: string | null;
  coverSrc: string;
  photos: readonly ProjectPhoto[];
};

type ProjectSource = Omit<Project, "seo" | "task" | "location">;

const portfolioProjects: readonly ProjectSource[] = portfolioEntries.map((entry) => {
  const photos = portfolioPhotos[entry.slug];
  const cover = photos.find((photo) => photo.file === entry.cover);
  if (!cover) throw new Error(`Portfolio cover not found: ${entry.slug}/${entry.cover}`);
  return {
    slug: entry.slug,
    title: entry.title,
    category: entry.category,
    description: entry.description,
    paragraphs: [],
    works: entry.works,
    serviceSlugs: entry.serviceSlugs,
    citySlug: null,
    coverSrc: cover.src,
    photos: photos.map(({ src, preview, width, height, previewWidth, previewHeight }) => ({ src, preview, width, height, previewWidth, previewHeight, alt: entry.title })),
  };
});

const projectSources: readonly ProjectSource[] = [...portfolioProjects, ...importedProjects];

export const projects: readonly Project[] = projectSources.map((project) => {
  const content = projectContent[project.slug];
  if (!content) throw new Error(`Complete the case content before publishing: ${project.slug}`);
  if (content.photoAlts.length !== project.photos.length || content.photoAlts.some((alt) => !alt.trim())) {
    throw new Error(`Describe every project photo: ${project.slug}`);
  }
  const works = content.works ?? project.works;
  if (!content.seo.title.trim() || !content.seo.description.trim() || !content.description.trim() || content.task.length < 2 || content.task.some((paragraph) => !paragraph.trim()) || !works?.length) {
    throw new Error(`Complete the metadata, task and works before publishing: ${project.slug}`);
  }
  return {
    ...project,
    seo: content.seo,
    description: content.description,
    task: content.task,
    works,
    location: content.location,
    citySlug: content.citySlug ?? project.citySlug,
    photos: project.photos.map((photo, index) => {
      const alt = content.photoAlts[index];
      if (!alt) throw new Error(`Missing photo description: ${project.slug}/${index}`);
      return { ...photo, alt };
    }),
  };
});
export const engineeringProjects = projects.filter((project) => project.category === "engineering");
export const otherProjects = projects.filter((project) => project.category !== "engineering");

export const projectCategoryLabels: Readonly<Record<string, string>> = {
  engineering: "Инженерные системы",
  construction: "Монтаж конструкций",
  renovation: "Реконструкция и ремонт",
};

export function findProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function projectsForService(slug: string) {
  return projects.filter((project) => project.serviceSlugs.includes(slug));
}

export function projectCover(project: Project): ProjectPhoto {
  const photo = project.photos.find((item) => item.src === project.coverSrc) ?? project.photos[0];
  if (!photo) throw new Error(`Project has no photos: ${project.slug}`);
  return photo;
}
