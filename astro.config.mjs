// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import biomes from './src/data/generated/biomes.json' with { type: 'json' };

// The site is served from https://prolinplayz43.github.io/prolinsuniverse-wiki/
// If you rename the repo or move to a custom domain, change `site` and `base` here (and nothing else).
export default defineConfig({
  site: 'https://prolinplayz43.github.io',
  base: '/prolinsuniverse-wiki',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'Prolins Universe Wiki',
      description: 'The wiki for the Prolins Universe NeoForge mod: mobs, bosses, items, blocks and biomes.',
      customCss: ['./src/styles/wiki.css'],
      head: [{ tag: 'meta', attrs: { name: 'theme-color', content: '#0a0e17' } }],
      components: {
        Banner: './src/components/Banner.astro',
        Hero: './src/components/overrides/Hero.astro',
        PageTitle: './src/components/overrides/PageTitle.astro',
        Footer: './src/components/overrides/Footer.astro',
        SocialIcons: './src/components/overrides/SocialIcons.astro',
        // dark navy only: no theme switch, no light mode
        ThemeProvider: './src/components/overrides/ThemeProvider.astro',
        ThemeSelect: './src/components/overrides/ThemeSelect.astro',
      },
      lastUpdated: false,
      pagination: false,
      sidebar: [
        {
          label: 'Start here',
          items: [
            { label: 'Home', link: '/' },
            { label: 'Report a bug', link: '/report-a-bug/' },
            { label: 'Changelog', link: '/changelog/' },
          ],
        },
        { label: 'Mobs', collapsed: true, items: [{ autogenerate: { directory: 'mobs' } }] },
        { label: 'Bosses', collapsed: true, items: [{ autogenerate: { directory: 'bosses' } }] },
        {
          label: 'Items & blocks',
          items: [
            { label: 'Items', link: '/items/' },
            { label: 'Blocks', link: '/blocks/' },
          ],
        },
        {
          label: 'World',
          collapsed: true,
          items: [
            { label: 'All biomes', link: '/biomes/' },
            ...[...biomes].sort((a, b) => a.name.localeCompare(b.name)).map((b) => ({ label: b.name, link: `/biomes/${b.id}/` })),
          ],
        },
      ],
    }),
  ],
});
