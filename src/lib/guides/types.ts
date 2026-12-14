export type Question = readonly [question: string, answer: string];

export type DeveloperGuide = {
  slug: string;
  title: string;
  reference: { label: string; href: string };
  description: string;
  intro: string;
  toolExample?: { slug: string; label: string; task: string };
  updatedOn?: string;
  sections: {
    title: string;
    paragraphs: string[];
    code?: { language: string; source: string; result?: string; resultLabel?: string };
  }[];
  faq: Question[];
  tools: string[];
  related: string[];
};
