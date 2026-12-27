/* The case studies' names and URLs, kept apart from the case-study components
   so the home page and the Work page can link to them without loading them. */
export const CASES = [
  { slug: 'customer-portal', name: 'Customer Portal' },
  { slug: 'developer-portal', name: 'Developer Portal' },
  { slug: 'alert-management', name: 'Alert Management' },
  { slug: 'invoice', name: 'Invoice Design' },
  { slug: 'knowledge-base', name: 'Knowledge Base' },
  { slug: 'ai-assistance', name: 'Polarin AI Assistance', locked: true },
];
// shared on request: the link opens an email instead of the study
export const requestAccess = (name) =>
  `mailto:prashant.kumar3058@gmail.com?subject=${encodeURIComponent(`${name} case study`)}&body=${encodeURIComponent(`Hi Prashant, I'd like to read the ${name} case study.`)}`;

export const caseSlug = (name) => CASES.find((c) => c.name === name)?.slug;
export const caseHref = (name) => {
  const slug = caseSlug(name);
  return slug ? `#/case/${slug}` : '#/';
};
