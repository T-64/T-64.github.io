// 站点信息与链接。改这里即可，不用碰页面代码。
// 链接留空字符串 '' 就不会显示。

export const SITE_TITLE = 'Zhaoqing Tan';
export const SITE_DESCRIPTION =
	'Zhaoqing Tan studies information technology in Stuttgart and writes about how AI agents are built.';

export const LINKS: { label: string; href: string }[] = [
	{ label: 'Email', href: 'mailto:hi@zhaoqingtan.de' },
	{ label: 'GitHub', href: 'https://github.com/T-64' },
	{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/zhaoqing-tan-a10471435/' },
	{ label: 'CV', href: '' }, // 例如把 PDF 放进 public/cv.pdf，再填 '/cv.pdf'
];

// 顶栏右边的链接
export const NAV: { label: string; href: string }[] = [
	{ label: 'Writing', href: '/#writing' },
	{ label: 'Projects', href: '/#projects' },
];

// 主页底部落款
export const SIGNATURE = 'Stuttgart, November 2026';
