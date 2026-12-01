#!/usr/bin/env node
// 把一篇写好的 Markdown 放进网站，并在本地打开预览。不会推送，推送用 npm run ship。
//
//   npm run note -- ~/路径/想法.md     → Notes（/notes/，写给自己的，任何话题、任何语言）
//   npm run post -- ~/路径/文章.md     → Writing（/blog/，首页列表）
//
// 原文件不动，只复制一份进来。Markdown 不需要 frontmatter：
// 第一行 "# 标题" 会当作标题，日期用今天。网址名默认取文件名（英文时）或今天日期。
// 想自己定网址名：npm run note -- 文件.md --slug my-name
// 语言自动判断；标签可以在原文开头写 frontmatter：tags: [german, cooking]

import { execSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';

const [kind, file, ...rest] = process.argv.slice(2);
const target = { note: { dir: 'src/content/notes', url: 'notes', label: 'Notes' }, post: { dir: 'src/content/blog', url: 'blog', label: 'Writing' } }[kind];
if (!target || !file) {
	console.log('用法：npm run note -- 文件.md   或   npm run post -- 文件.md');
	process.exit(1);
}
const src = resolve(file.replace(/^~(?=\/)/, process.env.HOME));
if (!existsSync(src)) {
	console.error(`找不到文件：${src}`);
	process.exit(1);
}

const root = resolve(import.meta.dirname, '..');
let text = readFileSync(src, 'utf8').replace(/^﻿/, '');

// 已有 frontmatter 就读出来；没有就自己生成
let meta = {};
const fm = text.match(/^---\n([\s\S]*?)\n---\n?/);
if (fm) {
	for (const line of fm[1].split('\n')) {
		const m = line.match(/^(\w+):\s*(.*)$/);
		if (m) meta[m[1]] = m[2].replace(/^["']|["']$/g, '');
	}
	text = text.slice(fm[0].length);
}
if (!meta.title) {
	const h1 = text.match(/^\s*#\s+(.+)\s*$/m);
	if (h1) {
		meta.title = h1[1].trim();
		text = text.replace(h1[0], '');
	} else {
		meta.title = basename(src, extname(src));
	}
}
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date()); // YYYY-MM-DD
meta.pubDate ||= today;

// 网址名
const slugArg = rest[rest.indexOf('--slug') + 1];
const fromName = basename(src, extname(src)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
let slug = (rest.includes('--slug') && slugArg) || (/^[a-z0-9-]{3,}$/.test(fromName) && /[a-z]/.test(fromName) ? fromName : meta.pubDate);
let n = 2;
const base = slug;
while (existsSync(join(root, target.dir, `${slug}.md`))) slug = `${base}-${n++}`;

// 本地图片暂不支持，提醒一下
if (/!\[\[|!\[[^\]]*\]\((?!https?:)/.test(text)) {
	console.warn('⚠️  文里有本地图片（![[...]] 或相对路径），网站上不会显示。先删掉或换成网络图片。');
}
if (/\[\[[^\]]+\]\]/.test(text)) {
	console.warn('⚠️  文里有 Obsidian 双链 [[...]]，网站上会原样显示成文字。');
}

const q = (s) => JSON.stringify(String(s));
const header = [
	'---',
	`title: ${q(meta.title)}`,
	...(meta.description ? [`description: ${q(meta.description)}`] : []),
	`pubDate: ${meta.pubDate}`,
	...(meta.lang ? [`lang: ${meta.lang}`] : []),
	...(meta.tags ? [`tags: ${meta.tags.startsWith('[') ? meta.tags : `[${meta.tags}]`}`] : []),
	'---',
	'',
];
if (kind === 'post' && !meta.description) {
	console.error('Writing 的文章需要一句 description（搜索结果和分享卡片用）。在原文开头加上：\n---\ndescription: "一句话简介"\n---');
	process.exit(1);
}
const out = join(root, target.dir, `${slug}.md`);
writeFileSync(out, header.join('\n') + '\n' + text.trim() + '\n');

const url = `http://localhost:4321/${target.url}/${slug}/`;
console.log(`\n✓ 已放进${target.label}：${out.replace(root + '/', '')}`);
console.log(`  标题：${meta.title}`);
console.log(`  日期：${meta.pubDate}`);
console.log(`  上线后的网址：https://zhaoqingtan.de/${target.url}/${slug}/`);

// 打开本地预览（Astro 需要 Node ≥ 22.23）
const [maj, min] = process.versions.node.split('.').map(Number);
if (maj > 22 || (maj === 22 && min >= 23)) {
	spawnSync('npx', ['astro', 'dev', '--background'], { cwd: root, stdio: 'ignore' });
	try { execSync(`open ${url}`); } catch {}
	console.log(`\n预览：${url}`);
} else {
	console.log(`\n预览：先运行  nvm use && npm run dev  然后打开 ${url}`);
}
console.log('想改字：直接改上面那个文件，预览会自动刷新。');
console.log('满意了：npm run ship    不想要了：把那个文件移到废纸篓。\n');
