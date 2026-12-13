# Print

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/hero-dark.svg">
  <img alt="Print — 为双语技术作者打造的 TUI 风格 Astro 博客主题" src="./docs/hero-light.svg">
</picture>

[English](./README.md) · [繁體中文](./README.zh-TW.md) · **简体中文**

TUI 风格的 Astro v7 博客主题，为双语技术作者打造。

- **EN / 简体中文 / 繁體中文**开箱即用
- **Mermaid → 静态 SVG**，零 client JS
- **SEO/GEO 全包**：`llms.txt`、JSON-LD、hreflang sitemap、RSS

[**在线 Demo**](https://riceball-tw.github.io/print/zh-cn/) · [English demo](https://riceball-tw.github.io/print/en/) · [繁體中文 demo](https://riceball-tw.github.io/print/zh-tw/) · [Astro 主题目录](https://astro.build/themes/details/print/)

```sh
npm create astro@latest -- --template riceball-tw/print
```

![Print 文章页：Expressive Code 代码高亮、分类侧边栏与 TUI 导航](./public/demo.jpg)

## 功能

- **TUI 美学** — 闪烁光标、`[括号]` 导航、明亮与深色主题
- **[Mermaid](https://riceball-tw.github.io/print/en/posts/mermaid-gallery/)** — 30+ 种图表，构建时渲染静态 SVG，0 JS
- **[Expressive Code](https://riceball-tw.github.io/print/en/posts/expressive-code-demo/)** — 外框、行标记、复制按钮
- **i18n** — English、简体中文、繁體中文；各语言 RSS + hreflang
- **文章 + 短帖** — 两种内容类型，各有索引与分类页
- **SEO/GEO** — `llms.txt`、JSON-LD 作者身份、sitemap `lastmod`、自动 OG 图片
- **任意部署** — GitHub Pages 或 Cloudflare Pages，一个 workflow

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
