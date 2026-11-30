// Trestly documentation site (the bridge's product name; the token is kUSDT). Static output only: `npm run build` writes dist/.
//
// SITE_URL (optional) is the public origin the site will be served from, for
// example https://docs.example.org. It enables the sitemap and canonical URLs.
// BASE_PATH (optional) is the path under that origin, for a site that doesn't
// live at its root (GitHub Pages: https://<owner>.github.io/<repo>/ needs
// BASE_PATH=/<repo>). The pages link to each other with root paths
// ("/protocol/finality/"): `npm run build:pages` prefixes them after the build
// (scripts/base-links.mjs).
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';
import trestlyDark from './src/themes/trestly-dark.json' with { type: 'json' };
import trestlyLight from './src/themes/trestly-light.json' with { type: 'json' };

const site = process.env.SITE_URL || undefined;
const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  integrations: [
    starlight({
      title: 'Trestly',
      logo: { src: './src/assets/logo.svg', alt: '' },
      description:
        'Trestly documentation. kUSDT: USDT locked on Ethereum and BNB Chain, issued 1:1 on Kaspa Layer 1 as a KCC-20 covenant token.',
      favicon: '/favicon.svg',
      customCss: ['@fontsource-variable/figtree/wght.css', './src/styles/trestly.css'],
      components: {
        Hero: './src/components/Hero.astro',
        MarkdownContent: './src/components/MarkdownContent.astro',
        ThemeProvider: './src/components/ThemeProvider.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      social: [
        { icon: 'external', label: 'Open the app', href: 'https://trestly.io/' },
        { icon: 'x.com', label: 'Trestly on X', href: 'https://x.com/trestly_io' },
        { icon: 'telegram', label: 'Trestly on Telegram', href: 'https://t.me/trestly' },
        { icon: 'github', label: 'The open code on GitHub', href: 'https://github.com/kaspador/kusdt-open' },
      ],
      // Starlight writes each page's title and description; the picture is the same on all.
      head: site
        ? [
            { tag: 'meta', attrs: { property: 'og:image', content: new URL(`${base}og.jpg`, site).href } },
            { tag: 'meta', attrs: { property: 'og:image:type', content: 'image/jpeg' } },
            { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
            { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
            { tag: 'meta', attrs: { name: 'twitter:site', content: '@trestly_io' } },
            { tag: 'meta', attrs: { name: 'twitter:image', content: new URL(`${base}og.jpg`, site).href } },
          ]
        : [],
      // Links are validated on the root build (`npm run build`); a build under a base path
      // keeps the pages' root links and prefixes them afterwards (scripts/base-links.mjs).
      plugins: base === '/' ? [starlightLinksValidator()] : [],
      expressiveCode: {
        themes: [trestlyDark, trestlyLight],
        useStarlightUiThemeColors: true,
        styleOverrides: {
          borderRadius: '0.875rem',
          codeFontFamily: 'var(--__sl-font-mono)',
          uiFontFamily: 'var(--__sl-font)',
          frames: { tooltipSuccessBackground: '#2a3f42', tooltipSuccessForeground: '#f4f8f7' },
        },
      },
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      sidebar: [
        {
          label: 'Overview',
          items: [
            { label: 'What is kUSDT', link: '/' },
            'overview/why-kaspa-l1',
            'overview/status',
          ],
        },
        {
          label: 'Getting started',
          items: [
            'getting-started/web-app',
            'getting-started/bridge-in',
            'getting-started/swap',
            'getting-started/open-pools',
            'getting-started/buy-with-card',
            'getting-started/redeem',
            'getting-started/wallet',
            'getting-started/public-testnet',
          ],
        },
        {
          label: 'Integrate',
          items: [
            'integrate/overview',
            'integrate/developer-guide',
            'integrate/kusdt-wallet',
            'integrate/kusdt-token',
            'integrate/wallets',
            'integrate/websites',
            'integrate/exchanges',
            'integrate/bridge-state',
            'integrate/risks',
          ],
        },
        {
          label: 'Concepts',
          items: [
            'concepts/covenants',
            'concepts/covenant-ids',
            'concepts/states-and-templates',
            'concepts/owner-schemes',
            'concepts/kcc20-tokens',
            'concepts/borrowed-receive',
            'concepts/metadata',
          ],
        },
        {
          label: 'Architecture',
          items: [
            'architecture/overview',
            'architecture/components',
            'architecture/communication',
            'architecture/following-states',
          ],
        },
        {
          label: 'Protocol',
          items: [
            'protocol/identifiers-and-units',
            'protocol/deposits-and-mints',
            'protocol/redemptions-and-releases',
            'protocol/burn-owner-and-payload',
            'protocol/refunds',
            'protocol/fees',
            'protocol/limits',
            'protocol/finality',
            'protocol/messages',
            'protocol/coordinator-api',
            'protocol/wallet-provider',
          ],
        },
        {
          label: 'Contracts',
          items: ['contracts/bridge-mint', 'contracts/kusdt-token', 'contracts/kaspool', 'contracts/pair-pool', 'contracts/kusdt-vault', 'contracts/buy-forwarder'],
        },
        {
          label: 'Security',
          items: [
            'security/trust-model',
            'security/threat-model',
            'security/invariants',
            'security/governance',
            'security/guardian',
            'security/monitor',
            'security/known-limits',
            'security/audit-status',
            'security/mainnet-checklist',
          ],
        },
        {
          label: 'Kaspa specifics',
          items: [
            'kaspa/signature-operations',
            'kaspa/storage-mass',
            'kaspa/relay-fees',
            'kaspa/kcc20-template',
          ],
        },
        {
          label: 'Developers',
          items: [
            'developers/repository',
            'developers/build-and-test',
            'developers/kusdt-tx',
            'developers/verify-template',
            'developers/simnet',
            'developers/operations',
            'developers/mainnet-servers',
          ],
        },
        {
          label: 'Reference',
          items: ['reference/faq', 'reference/glossary', 'reference/roadmap', 'reference/terms', 'reference/privacy', 'reference/media-kit'],
        },
      ],
    }),
  ],
});
