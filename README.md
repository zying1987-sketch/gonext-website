# GO NEXT 官网

面向海外制造业决策者的中国产业研学站点（制造业 AI 转型研学 / 中国机器人产业研学），四语、零依赖、纯静态。

- 正式域名：**https://gonextacademy.cn**
- 中文 `/` ・ English `/en/` ・ 日本語 `/ja/` ・ Deutsch `/de/`
- 34 个页面：7 个主题页 × 4 语 + 2 篇 Insights 文章 × 3 语（德语 Insights 指向英文原文）
- 无构建依赖、无框架、无 CDN 依赖：`index.html` + `assets/css/site.css` + `assets/js/site.js`

## 目录

| 路径 | 内容 |
|---|---|
| `index.html` | 中文首页 |
| `manufacturing-ai/` `robotics/` | 两个研学方向（A / B 页） |
| `ecosystem/` | 产业资源与专家网络（52 家企业 + 6 家高校） |
| `insights/` | 洞察列表与两篇文章 |
| `about/` `contact/` | 关于 / 联系 |
| `en/` `ja/` `de/` | 英 / 日 / 德三个语言版本，结构同构 |
| `assets/` | CSS、JS、图片、企业标识 |
| `404.html` | 自定义 404 |
| `sitemap.xml` `robots.txt` | SEO 文件（绝对 URL，含四语 hreflang） |
| `_headers` `_redirects` | Cloudflare Pages / Netlify 的缓存头与 www→裸域 301 |

## 部署

静态托管直接发布**仓库根目录**，无需构建步骤。

- **Cloudflare Pages**：连接本仓库 → Framework preset 选 `None` → Build command 留空 → Output directory 填 `/`。
- **GitHub Pages**：Settings → Pages → Source 选 `Deploy from a branch` → `main` / `root`；绑定自定义域名后在本仓库根目录加入 `CNAME`（内容 `gonextacademy.cn`）。
- 上传整站压缩包：`GO_NEXT_官网_上线包_*.zip`（由本地 `_build/` 生成，不在本仓库内）。

## 联系

- 邮箱：gonextacademy@outlook.com
- 电话：+86 15601904829
- 运营主体：上海煮趣商务咨询有限公司
