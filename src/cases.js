/* The case studies' names and URLs, kept apart from the case-study components
   so the home page and the Work page can link to them without loading them. */
export const CASES = [
  { slug: 'customer-portal', name: 'Customer Portal' },
  { slug: 'invoice', name: 'Invoice Design' },
  { slug: 'developer-portal', name: 'Developer Portal', locked: true },
  { slug: 'knowledge-base', name: 'Knowledge Base' },
  { slug: 'ai-assistance', name: 'Polarin AI Assistance' },
];
// shared on request: the link opens an email instead of the study
export const REQUEST_ACCESS = 'mailto:prashant.kumar3058@gmail.com?subject=Developer%20Portal%20case%20study&body=Hi%20Prashant%2C%20I%27d%20like%20to%20read%20the%20Developer%20Portal%20case%20study.';

export const caseSlug = (name) => CASES.find((c) => c.name === name)?.slug;
export const caseHref = (name) => {
  const slug = caseSlug(name);
  return slug ? `#/case/${slug}` : '#/';
};
