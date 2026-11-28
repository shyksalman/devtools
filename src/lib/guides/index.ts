import { dataGuides } from "./data";
import { operationsGuides } from "./operations";
import { webGuides } from "./web";

// Set updatedOn on an individual guide when its technical content changes.
export const guidePublicationDate = "2026-11-28";
export const guides = [...dataGuides, ...operationsGuides, ...webGuides];
export const guidePath = (slug: string) => "/blog/" + slug;
export const getGuide = (slug: string) => guides.find((guide) => guide.slug === slug);
