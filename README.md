# zhaoqingtan.de

Zhaoqing Tan 的个人主页与博客，线上地址 https://zhaoqingtan.de 。Astro 静态站，push 到 `main` 后由 GitHub Actions 部署到 GitHub Pages（t-64.github.io），Cloudflare 再把它转发到 zhaoqingtan.de。

## 改主页

- 简介文字：`src/copy/intro.md`（纯 Markdown）
- 链接（Email / GitHub / LinkedIn / CV）和落款：`src/consts.ts`（留空字符串就不显示）

## 发一篇文章（两步）

文章在哪儿写都行（Obsidian、随便哪个编辑器），写成一个 `.md` 文件。第一行写 `# 标题` 就够了，不用 frontmatter。

```bash
cd ~/code/website && nvm use
```

1. **放进来并预览**（原文件不动，只复制一份进网站）

   ```bash
   npm run note -- ~/路径/想法.md        # Notes：写给自己的，任何话题、任何语言 → /notes/
   npm run post -- ~/路径/my-post.md     # Writing：技术文章，上首页列表 → /blog/
   ```

   浏览器会自动打开本地预览。要改字就直接改它打印出来的那个文件，预览自动刷新。不想要了就把那个文件移到废纸篓。

2. **发布**

   ```bash
   npm run ship
   ```

   它会列出要公开的改动，问你 y/N，确认后 commit + push。一两分钟后上线。

> Writing 的文章还需要一句简介，在原文开头加：
> ```
> ---
> description: "一句话简介"
> ---
> ```
> Notes 不用。网址名默认取英文文件名，中文文件名就用日期；想自己定：`npm run note -- 文件.md --slug my-name`。

### 两类文章的区别

| | Writing | Notes |
|---|---|---|
| 放哪 | `src/content/blog/` | `src/content/notes/` |
| 首页 | 列在 Writing 下 | 不列，只在底部和左上角菜单里有入口 |
| 写给谁 | 别人：招聘方、同行 | 自己：想法、学德语、做菜…… |

### 语言和标签

两栏都不按语言分。每篇的语言自动判断（中文为主→中文排版，德文→德文日期和断字），判断错了就在开头写 `lang: zh` / `en` / `de`。话题用标签：`tags: [german, cooking]`，目前显示在文章页的日期后面；某个标签攒到三四篇再给它开页面。

### 翻译

原文用中文（或德文）写的，可以之后再补一个英文版。网站默认显示英文，顶部一行写着"Translated from Chinese. See the original →"；点进去是原文，顶部写"这是原文 · Read in English →"。

```bash
npm run translate -- 网址名 ~/路径/英文译文.md
```

网址名就是文章网址最后那段（例如 `/notes/2026-11-30/` 里的 `2026-11-30`）。它会把原文挪到 `zh/`（或 `de/`）子文件夹，译文放在原来的位置；日期、标签从原文抄过来。原文的网址变成 `/notes/2026-11-30/zh/`，英文版保持原来的网址。然后照常 `npm run ship`。

### 草稿（可选）

还没想好要不要发的，可以放 `src/content/drafts/`：本地预览能看到（标 `draft`），但这个文件夹被 `.gitignore` 排除，**永远不会推上去**。

## 加一个项目

项目只放能演示的，首页点项目名就直接进 demo，没有介绍页。在 `src/content/projects/` 新建 `名字.md`：

```md
---
title: "名字"
summary: "一句话（现在不显示，留着备用）"
demo: "https://demo.zhaoqingtan.de/名字/"
code: "https://github.com/T-64/名字"   # 可选：首页这一行右边会出现淡淡的 code 链接，鼠标指上去才变清楚
codeSoon: true                          # 可选：还没开源时写这个，显示 "code coming soon"
order: 4
---
```

正文写了也不会显示。旧的 `/projects/名字/` 地址会自动跳到 demo。

## 注意

- 进了 `src/content/blog/` 或 `src/content/notes/` 并 push 的内容会留在公开的 Git 历史里，之后删除文件也无法从历史中抹掉。没定稿的东西只放 `drafts/`。
- 需要 Node ≥ 22.23（`.nvmrc` 指定 24）。
