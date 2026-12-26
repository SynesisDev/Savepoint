export const SITE_TITLE = 'Sýnesis';
export const SITE_DESCRIPTION = 'Sýnesis — Posts and Playground';

export const pages = {
	home: { href: '/', en: 'Home', zh: '首页' },
	posts: { href: '/blog/', en: 'Posts', zh: '文章' },
	desktop: { href: '/desktop/', en: 'Launch Desktop', zh: '启动桌面' },
	friends: { href: '/friends/', en: 'Friends', zh: '友链' },
} as const;

export type Page = keyof typeof pages;
