# Print

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/hero-dark.svg">
  <img alt="Print — 為雙語技術作者打造的 TUI 風格 Astro 部落格主題" src="./docs/hero-light.svg">
</picture>

[English](./README.md) · **繁體中文** · [简体中文](./README.zh-CN.md)

Print 是一個極簡、TUI（終端機介面）風格的 Astro v7 部落格主題，為需要以多種語言寫作的技術作者打造。English、简体中文、繁體中文開箱即用；Mermaid 圖表在建置時渲染成靜態 SVG，完全不需要 client-side JavaScript；SEO/GEO 的基礎建設——`llms.txt`、JSON-LD 作者身分、hreflang sitemap、各語言 RSS——都已經幫你處理好。

[**線上 Demo**](https://riceball-tw.github.io/print/zh-tw/) · [English demo](https://riceball-tw.github.io/print/en/) · [简体中文 demo](https://riceball-tw.github.io/print/zh-cn/) · [Astro 主題目錄](https://astro.build/themes/details/print/)

```sh
npm create astro@latest -- --template riceball-tw/print
```

![Print 文章頁：Expressive Code 程式碼高亮、分類側邊欄與 TUI 導覽](./public/demo.jpg)

**Print 適合你，如果**你寫技術文章（程式碼 + 圖表）、以英文和／或中文發表，並且想要一個完全屬於自己、快速的靜態部落格——不需要 CMS、不需要資料庫，所有設定都在 repo 裡的檔案中。**Print 可能不適合你，如果**你需要視覺化頁面編輯器、開箱即用的留言／帳號系統，或行銷網站版型。

## 功能

- **TUI 美學** — 閃爍游標、`[括號]` 導覽項目、等寬字 metadata、細線分隔、明亮與深色主題
- **[Mermaid 圖表](https://riceball-tw.github.io/print/en/posts/mermaid-gallery/)** — 30+ 種圖表（flowchart、sequence、C4、Wardley map、Gantt、git graph…）透過 [Pele](https://pele.run/) 在**建置時渲染成靜態 SVG**，與頁面共用同一套 CSS 變數主題色 — 零 client-side JavaScript
- **[Expressive Code](https://riceball-tw.github.io/print/en/posts/expressive-code-demo/)** — 語法高亮、編輯器與終端機外框、行標記、詞彙高亮，每個程式碼區塊都有複製按鈕，並跟隨明暗主題切換
- **內建 i18n** — English、简体中文、繁體中文開箱即用
- **兩種內容類型** — 長文 `post` 與短文 `note`，各自有索引頁、詳細頁與分類頁
- **每篇文章的 OG 圖片** — 社群分享卡（`1200×630`）在 CI 中透過 [goog](https://github.com/riceball-tw/goog) 由可自訂的 HTML 模板產生
- **Sitemap** — 每筆條目帶有來自 frontmatter 的 `lastmod`，以及實際存在翻譯的 hreflang alternates
- **llms.txt** — 自動產生的 `/llms.txt` Markdown 索引，方便 AI 系統理解你的網站，遵循 [llmstxt.org](https://llmstxt.org)
- **RSS** — `/rss.xml`（預設語言）加上各語言的 `/{lang}/rss.xml`，自動被瀏覽器與閱讀器發現
- **結構化資料** — 每頁都有 Schema.org JSON-LD（列表頁 `WebSite`/`Blog`、文章頁 `BlogPosting`），可設定作者身分
- **任意部署** — [GitHub Pages](https://pages.github.com/) 或 [Cloudflare Pages](https://pages.cloudflare.com/)，一個 workflow 搞定

## 快速開始

```sh
npm create astro@latest -- --template riceball-tw/print
cd <your-project>
pnpm install
pnpm run dev        # http://localhost:4321
```

自訂方式、內容寫作格式、部署與 OG 圖片設定，請見 [英文 README](./README.md)。

## 使用 Print 的網站

- [WebDong / 網頁東東](https://www.webdong.dev/zh-tw/) — 作者本人的三語部落格（EN / 简体中文 / 繁體中文），已遷移到 Print

你的網站也用 Print 嗎？歡迎開 PR 把它加進來。

## 授權

MIT

---

如果 Print 幫你省了時間，給這個 repo 一顆 ⭐ 能讓更多作者找到它。
