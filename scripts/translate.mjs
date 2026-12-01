#!/usr/bin/env node
// 给一篇已经发过（或已放进来）的文章加英文译文：
//
//   npm run translate -- 网址名 ~/路径/英文译文.md
//
// 做两件事：
//   1. 把原文挪进语言子文件夹，例如 src/content/notes/my-note.md → src/content/notes/zh/my-note.md
//      （原文的网址变成 /notes/my-note/zh/，页面顶部写"这是原文 · Read in English →"）
//   2. 译文放在原来的位置，成为默认显示的版本，顶部写"Translated from Chinese. See the original →"
// 日期、标签、项目等从原文抄过来；译文里第一行 "# 标题" 当作英文标题。不会推送。

import { execSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [slug, file] = process.argv.slice(2);
if (!slug || !file) {
	console.log('用法：npm run translate -- 网址名 英文译文.md\n网址名就是文章网址最后那段，例如 /notes/2026-11-30/ 里的 2026-11-30');
	process.exit(1);
}
const root = resolve(import.meta.dirname, '..');
const src = resolve(file.replace(/^~(?=\/)/, process.env.HOME));
if (!existsSync(src)) { console.error(`找不到译文：${src}`); process.exit(1); }

// find the current version
const where = [['notes', 'src/content/notes'], ['blog', 'src/content/blog'], ['blog', 'src/content/drafts']]
	.map(([url, dir]) => ({ url, dir, path: join(root, dir, `${slug}.md`) }))
	.find((c) => existsSync(c.path));
if (!where) { console.error(`没找到 ${slug}.md（在 notes、blog、drafts 里都找过了）`); process.exit(1); }

const parse = (text) => {
	const fm = text.match(/^---\n([\s\S]*?)\n---\n?/);
	const meta = {};
	if (fm) for (const line of fm[1].split('\n')) { const m = line.match(/^(\w+):\s*(.*)$/); if (m) meta[m[1]] = m[2]; }
	return { meta, body: fm ? text.slice(fm[0].length) : text };
};

const orig = parse(readFileSync(where.path, 'utf8'));
const unq = (s) => (s ?? '').replace(/^["']|["']$/g, '');
const cjk = (orig.body.match(/[一-鿿]/g) ?? []).length;
const lang = unq(orig.meta.lang) || (cjk > 50 ? 'zh' : /[äöüß]/.test(orig.body) ? 'de' : '');
if (!['zh', 'de'].includes(lang)) {
	console.error(`原文看起来不是中文或德文。如果判断错了，在原文开头写 lang: zh 或 lang: de 再试。`);
	process.exit(1);
}
const altDir = join(root, where.dir, lang);
const altPath = join(altDir, `${slug}.md`);
if (existsSync(altPath)) { console.error(`已经有原文了：${altPath.replace(root + '/', '')}`); process.exit(1); }

// English text
let { meta: tmeta, body: tbody } = parse(readFileSync(src, 'utf8').replace(/^﻿/, ''));
let title = unq(tmeta.title);
if (!title) {
	const h1 = tbody.match(/^\s*#\s+(.+)\s*$/m);
	if (!h1) { console.error('译文第一行需要是 "# 英文标题"'); process.exit(1); }
	title = h1[1].trim();
	tbody = tbody.replace(h1[0], '');
}

// 1. move the original into its language folder (and mark its language)
mkdirSync(altDir, { recursive: true });
renameSync(where.path, altPath);
if (!orig.meta.lang) {
	const t = readFileSync(altPath, 'utf8').replace(/^---\n/, `---\nlang: ${lang}\n`);
	writeFileSync(altPath, t);
}

// 2. the translation takes the original's place
const keep = ['pubDate', 'updatedDate', 'tags', 'project'].filter((k) => orig.meta[k]).map((k) => `${k}: ${orig.meta[k]}`);
const description = unq(tmeta.description) || (where.url === 'blog' ? unq(orig.meta.description) : '');
const header = ['---', `title: ${JSON.stringify(title)}`, ...(description ? [`description: ${JSON.stringify(description)}`] : []), ...keep, 'lang: en', '---', ''];
writeFileSync(where.path, header.join('\n') + '\n' + tbody.trim() + '\n');

const url = `http://localhost:4321/${where.url}/${slug}/`;
console.log(`\n✓ 译文：${where.path.replace(root + '/', '')}   → ${url}`);
console.log(`✓ 原文：${altPath.replace(root + '/', '')}   → ${url}${lang}/`);
if (where.url === 'blog' && description && cjk > 50) console.log('⚠️  description 是从原文抄来的，可能还是中文，记得改成英文。');

const [maj, min] = process.versions.node.split('.').map(Number);
if (maj > 22 || (maj === 22 && min >= 23)) {
	spawnSync('npx', ['astro', 'dev', '--background'], { cwd: root, stdio: 'ignore' });
	try { execSync(`open ${url}`); } catch {}
} else {
	console.log(`\n预览：先运行  nvm use && npm run dev`);
}
console.log('满意了：npm run ship\n');
