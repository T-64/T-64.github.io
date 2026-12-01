import { getCollection } from 'astro:content';

// 翻译：同一篇的另一种语言版本放在语言子文件夹里，文件名相同。
//   src/content/notes/my-note.md      ← 默认显示的版本（通常是英文译文）  /notes/my-note/
//   src/content/notes/zh/my-note.md   ← 原文                             /notes/my-note/zh/
// 列表里只出现默认版本；它的 .original 指向原文。
const ALT = /^(zh|de|en)\/(.+)$/;
function pair<T extends { id: string }>(entries: T[]) {
	const alts = new Map<string, { lang: Lang; entry: T }>();
	const mains: (T & { original?: { lang: Lang; entry: T } })[] = [];
	for (const e of entries) {
		const m = e.id.match(ALT);
		if (m) alts.set(m[2], { lang: m[1] as Lang, entry: e });
		else mains.push(e);
	}
	for (const main of mains) main.original = alts.get(main.id);
	// a stray original with no English version yet: show it on its own, at its plain address
	for (const [id, alt] of alts) if (!mains.some((m) => m.id === id)) mains.push({ ...alt.entry, id, data: { ...(alt.entry as any).data, lang: alt.lang } });
	return mains;
}

// 已发布文章 +（仅本地预览时）草稿，按日期新到旧排序
export async function getPosts() {
	const published = (await getCollection('blog')).map((p) => ({ ...p, isDraft: false }));
	const drafts = import.meta.env.DEV
		? (await getCollection('drafts')).map((p) => ({ ...p, isDraft: true }))
		: [];
	return pair([...published, ...drafts]).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export type Post = Awaited<ReturnType<typeof getPosts>>[number];

// Notes，新到旧
export async function getNotes() {
	return pair((await getCollection('notes')).map((p) => ({ ...p, isDraft: false })))
		.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export type Note = Awaited<ReturnType<typeof getNotes>>[number];

// 一篇的语言：frontmatter 写了就用，否则看正文猜
export type Lang = 'zh' | 'en' | 'de';
export function langOf(entry: { data: { lang?: Lang; title: string }; body?: string }): Lang {
	if (entry.data.lang) return entry.data.lang;
	const text = (entry.data.title + ' ' + (entry.body ?? '')).replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '');
	const cjk = (text.match(/[\u4e00-\u9fff]/g) ?? []).length;
	const latin = (text.match(/[A-Za-zÄÖÜäöüß]/g) ?? []).length;
	if (cjk > latin / 4) return 'zh';
	const de = (text.match(/[äöüßÄÖÜ]|\b(und|nicht|der|die|das|ist|ich|mit)\b/g) ?? []).length;
	const en = (text.match(/\b(and|not|the|is|with|of|to)\b/g) ?? []).length;
	return de > en ? 'de' : 'en';
}

export const LOCALE: Record<Lang, { html: string; date: string; updated: string; name: string; isOriginal: string }> = {
	zh: { html: 'zh-CN', date: 'zh-CN', updated: '更新于', name: 'Chinese', isOriginal: '这是原文。' },
	en: { html: 'en', date: 'en-GB', updated: 'updated', name: 'English', isOriginal: 'This is the original.' },
	de: { html: 'de', date: 'de-DE', updated: 'aktualisiert', name: 'German', isOriginal: 'Das ist das Original.' },
};

// 项目，按 order 排
export async function getProjects() {
	return (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
}

// 项目在本站的落点：direct 的直接去 demo，其余去 /projects/<名字>/
export const projectHref = (p: Project) => (p.data.direct ? p.data.demo : `/projects/${p.id}/`);

export type Project = Awaited<ReturnType<typeof getProjects>>[number];
