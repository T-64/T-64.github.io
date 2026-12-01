#!/usr/bin/env node
// 把网站的改动推上线：列出要发布的东西，问一句，确认后 commit + push。
// push 到 main 之后一两分钟网站自动更新。

import { execSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';

const sh = (c) => execSync(c, { encoding: 'utf8' }).trim();

const status = sh('git status --porcelain');
if (!status) {
	console.log('没有要发布的改动。');
	process.exit(0);
}

console.log('\n这些改动会被公开（进了 Git 历史就删不掉）：\n');
console.log(status.split('\n').map((l) => '  ' + l).join('\n'));

// 新增的文章当 commit 信息
const added = status
	.split('\n')
	.filter((l) => /^(\?\?|A )/.test(l) && /src\/content\/(notes|blog)\/.+\.mdx?$/.test(l))
	.map((l) => l.slice(3).split('/').pop().replace(/\.mdx?$/, ''));
const message = added.length ? `Publish: ${added.join(', ')}` : 'Update site';

const rl = createInterface({ input: process.stdin, output: process.stdout });
const ok = (await rl.question(`\n发布吗？commit 信息："${message}"  [y/N] `)).trim().toLowerCase();
rl.close();
if (ok !== 'y' && ok !== 'yes') {
	console.log('没发布。');
	process.exit(0);
}

execSync('git add -A', { stdio: 'inherit' });
execSync(`git commit -m ${JSON.stringify(message)}`, { stdio: 'inherit' });
execSync('git push', { stdio: 'inherit' });
console.log('\n✓ 已推送。一两分钟后在 https://zhaoqingtan.de 上能看到。');
