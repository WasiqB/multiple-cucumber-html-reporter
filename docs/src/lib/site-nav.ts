export interface SiteNavLink {
  label: string;
  href: string;
  description?: string;
  external?: boolean;
}

export interface SiteNavGroup {
  title: string;
  links: SiteNavLink[];
}

/** Primary top-navigation destinations, kept in one place for the navbar and footer. */
export const PRIMARY_NAV_LINKS: SiteNavLink[] = [
  { label: 'Features', href: '/features', description: 'Explore what the reporter can do' },
  { label: 'How it works', href: '/how-it-works', description: 'See the report generation workflow' },
  { label: 'Docs', href: '/docs', description: 'Guides, CLI setup, and framework integrations' },
  { label: 'Config Builder', href: '/config-builder', description: 'Visually build your config file' },
  { label: 'Showcase', href: '/showcase', description: 'See teams using the reporter' },
  { label: 'Community', href: '/community', description: 'Get help and contribute' },
  { label: 'Sponsors', href: '/sponsors', description: 'Support the project' },
  { label: 'Cloud', href: '/cloud', description: 'Join the Cloud Reports waitlist' },
];

export const FOOTER_NAV_GROUPS: SiteNavGroup[] = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '/features' },
      { label: 'How it works', href: '/how-it-works' },
      { label: 'Showcase', href: '/showcase' },
      { label: 'Config Builder', href: '/config-builder' },
    ],
  },
  {
    title: 'Documentation',
    links: [
      { label: 'Docs', href: '/docs' },
      { label: 'Installation', href: '/docs/installation' },
      { label: 'CLI', href: '/docs/cli' },
      { label: 'Frameworks', href: '/docs/frameworks' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'Community', href: '/community' },
      { label: 'Sponsors', href: '/sponsors' },
      {
        label: 'GitHub Discussions',
        href: 'https://github.com/WasiqB/multiple-cucumber-html-reporter/discussions',
        external: true,
      },
      { label: 'Contributing', href: '/docs/contributing' },
    ],
  },
  {
    title: 'Cloud & Feedback',
    links: [
      { label: 'Cloud', href: '/cloud' },
      { label: 'Join the Waitlist', href: '/cloud#waitlist' },
      { label: 'User Survey', href: '/cloud#survey' },
    ],
  },
];

export const GITHUB_REPO_URL = 'https://github.com/WasiqB/multiple-cucumber-html-reporter';
export const NPM_PACKAGE_URL = 'https://www.npmjs.com/package/multiple-cucumber-html-reporter';
