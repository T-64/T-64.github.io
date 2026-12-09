import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 标题、简介写在 frontmatter 里，不经过 Markdown 的弯引号转换；这里补上，和正文一致：' → ’，"…" → “…”
const curly = (t: string) =>
	t.replace(/(^|[\s(\[{—–-])'/g, '$1‘').replace(/'/g, '’').replace(/(^|[\s(\[{—–-])"/g, '$1“').replace(/"/g, '”');
const text = z.string().transform(curly);

const schema = z.object({
	title: text,
	description: text,
	pubDate: z.coerce.date(),
	updatedDate: z.coerce.date().optional(),
	// 相关项目：填 src/content/projects/ 里的文件名（不带 .md），文末会出现 Demo / Code 链接
	project: z.string().optional(),
	// 语言：不写就自动判断（中文为主→zh，德文→de，其余→en）。只影响排版、日期格式和 <html lang>
	lang: z.enum(['zh', 'en', 'de']).optional(),
	// 话题标签，例如 [german, cooking]；暂时只显示在文章页，攒多了再开标签页
	tags: z.array(z.string()).default([]),
});

// 项目（只放能演示的）：src/content/projects/，每个一页（/projects/<文件名>/），首页 Projects 列表也从这里来
const projectSchema = z.object({
	title: text,
	summary: z.string(),          // 一句话，项目页标题下和分享卡片里显示
	demo: z.string().url(),       // 必填：这里只放能演示的项目
	code: z.string().url().optional(),
	codeSoon: z.boolean().default(false), // 代码还没公开：项目页显示灰色的 "Code coming soon"
	order: z.number().default(0), // 首页排序，小的在前
});

// 已发布：src/content/blog/（进 Git，公开）
const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	schema,
});

// 草稿：src/content/drafts/（被 .gitignore 排除，永远不会推上 GitHub，只在本地预览出现）
const drafts = defineCollection({
	loader: glob({ base: './src/content/drafts', pattern: '**/*.{md,mdx}' }),
	schema,
});

const projects = defineCollection({
	loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
	schema: projectSchema,
});

export const collections = { blog, drafts, projects };
