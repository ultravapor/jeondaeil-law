// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkBreaks from 'remark-breaks';
import { readdirSync, readFileSync } from 'node:fs';

const SITE = 'https://ywdaeillaw.com';

// 사이트맵 lastmod: 글은 frontmatter의 updatedDate(없으면 pubDate), 목록·홈은 가장 최근 글 날짜.
const postDir = new URL('./src/content/posts/', import.meta.url);
const postDates = Object.fromEntries(
  readdirSync(postDir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const fm = readFileSync(new URL(f, postDir), 'utf-8');
      const pick = (key) => fm.match(new RegExp(`^${key}:\\s*(\\S+)`, 'm'))?.[1];
      return [`${SITE}/posts/${f.replace(/\.md$/, '')}/`, pick('updatedDate') ?? pick('pubDate')];
    }),
);
const latest = Object.values(postDates).filter(Boolean).sort().at(-1);

// sitemap/canonical/JSON-LD가 전부 이 값을 씁니다.
export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      serialize(item) {
        const date = postDates[item.url] ?? latest;
        return date ? { ...item, lastmod: new Date(date).toISOString() } : item;
      },
    }),
  ],
  markdown: {
    // 본문은 한 줄 = 한 문장. 단일 줄바꿈을 실제 <br>로 렌더링합니다.
    remarkPlugins: [remarkBreaks],
  },
  build: {
    // 핵심 콘텐츠를 JavaScript 없이 읽을 수 있도록 정적 HTML로 빌드합니다.
    format: 'directory',
  },
});
