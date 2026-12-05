// Outside links used across the wiki. Change them here only.
import { site, href } from './data';

export const REPO = 'ProlinPlayz43/prolinsuniverse-wiki';
export const REPO_URL = `https://github.com/${REPO}`;
export const DISCORD_URL = 'https://discord.gg/e8JgrUKj6b';
export const MODRINTH_URL: string = site.modrinthUrl;
/** GitHub's issue form, with the documented mod version preselected. */
export const NEW_BUG_URL = `${REPO_URL}/issues/new?template=bug_report.yml`;
export const REPORT_PAGE = () => href('report-a-bug');
