# Print

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/hero-dark.svg">
  <img alt="Print — 为双语技术作者打造的 TUI 风格 Astro 博客主题" src="./docs/hero-light.svg">
</picture>

[English](./README.md) · [繁體中文](./README.zh-TW.md) · **简体中文**

Print 是一个极简、TUI（终端界面）风格的 Astro v7 博客主题，为需要以多种语言写作的技术作者打造。English、简体中文、繁體中文开箱即用；Mermaid 图表在构建时渲染成静态 SVG，完全不需要 client-side JavaScript；SEO/GEO 的基础设施——`llms.txt`、JSON-LD 作者身份、hreflang sitemap、各语言 RSS——都已经帮你处理好。

[**在线 Demo**](https://riceball-tw.github.io/print/zh-cn/) · [English demo](https://riceball-tw.github.io/print/en/) · [繁體中文 demo](https://riceball-tw.github.io/print/zh-tw/) · [Astro 主题目录](https://astro.build/themes/details/print/)

```sh
npm create astro@latest -- --template riceball-tw/print
```

![Print 文章页：Expressive Code 代码高亮、分类侧边栏与 TUI 导航](./public/demo.jpg)

**Print 适合你，如果**你写技术文章（代码 + 图表）、以英文和/或中文发表，并且想要一个完全属于自己、快速的静态博客——不需要 CMS、不需要数据库，所有配置都在 repo 里的文件中。**Print 可能不适合你，如果**你需要可视化页面编辑器、开箱即用的评论/账号系统，或营销网站版式。

## 功能

- **TUI 美学** — 闪烁光标、`[括号]` 导航项目、等宽字体 metadata、细线分隔、明亮与深色主题
- **[Mermaid 图表](https://riceball-tw.github.io/print/en/posts/mermaid-gallery/)** — 30+ 种图表（flowchart、sequence、C4、Wardley map、Gantt、git graph…）通过 [Pele](https://pele.run/) 在**构建时渲染成静态 SVG**，与页面共用同一套 CSS 变量主题色 — 零 client-side JavaScript
- **[Expressive Code](https://riceball-tw.github.io/print/en/posts/expressive-code-demo/)** — 语法高亮、编辑器与终端外框、行标记、词高亮，每个代码块都有复制按钮，并跟随明暗主题切换
- **内置 i18n** — English、简体中文、繁體中文开箱即用
- **两种内容类型** — 长文 `post` 与短文 `note`，各自有索引页、详情页与分类页
- **每篇文章的 OG 图片** — 社交分享卡（`1200×630`）在 CI 中通过 [goog](https://github.com/riceball-tw/goog) 由可自定义的 HTML 模板生成
- **Sitemap** — 每条条目带有来自 frontmatter 的 `lastmod`，以及实际存在翻译的 hreflang alternates
- **llms.txt** — 自动生成的 `/llms.txt` Markdown 索引，方便 AI 系统理解你的网站，遵循 [llmstxt.org](https://llmstxt.org)
- **RSS** — `/rss.xml`（默认语言）加上各语言的 `/{lang}/rss.xml`，自动被浏览器与阅读器发现
- **结构化数据** — 每页都有 Schema.org JSON-LD（列表页 `WebSite`/`Blog`、文章页 `BlogPosting`），可配置作者身份
- **任意部署** — [GitHub Pages](https://pages.github.com/) 或 [Cloudflare Pages](https://pages.cloudflare.com/)，一个 workflow 搞定

## 快速开始

```sh
npm create astro@latest -- --template riceball-tw/print
cd <your-project>
pnpm install
pnpm run dev        # http://localhost:4321
```

自定义方式、内容写作格式、部署与 OG 图片配置，请见 [英文 README](./README.md)。

## 使用 Print 的网站

- [WebDong / 網頁東東](https://www.webdong.dev/zh-tw/) — 作者本人的三语博客（EN / 简体中文 / 繁體中文），已迁移到 Print

你的网站也用 Print 吗？欢迎开 PR 把它加进来。

## 许可

MIT

---

如果 Print 帮你省了时间，给这个 repo 一颗 ⭐ 能让更多作者找到它。
