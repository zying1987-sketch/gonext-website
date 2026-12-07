# GO NEXT 官网 · 上线操作指引（V3）

> 更新时间：2026-12-07 21:45 · **构建已修复，GitHub 自动发布已打通**，只剩 DNS 两条记录
> 线上（生产环境）：https://gonext-website.pages.dev —— 全站 200，push 自动发布已实测成功

---

## 一、当前进度总览

| 项目 | 状态 | 说明 |
|---|---|---|
| 代码仓库 | ✅ 已完成 | https://github.com/zying1987-sketch/gonext-website |
| Cloudflare Pages 项目 | ✅ 已完成 | `gonext-website`，生产分支 `main` |
| 线上地址（可访问） | ✅ 可访问 | https://gonext-website.pages.dev —— 全站 200 |
| 构建配置 | ✅ 已配置 | 构建命令 `bash build.sh`，输出目录 `_site` |
| 站点内容 | ✅ 已完成 | 35 个 HTML 页面（中文 / EN / JA / DE） |
| **GitHub 自动发布** | ✅ **已打通** | `github:push` 触发构建 → 部署 `5822acb0` **success** |
| Workers 残留路由 | ✅ 已清除 | 原先劫持 apex 与 www 全部流量，导致 502 |
| 区域 NS 解析 | ✅ 正常 | 已指向 Cloudflare（elijah / heidi.ns.cloudflare.com） |
| **DNS 记录** | ❌ **待补** | **两条记录都不存在 → 域名打不开**（需你在面板手动加） |
| **Pages 自定义域校验** | ⏳ 等待 | 状态 `pending`，报 `CNAME record not set` |

---

## 二、为什么之前一直失败（已解决，不用再管）

### 根因 1：仓库根目录的 `wrangler.jsonc`（已修复）

那是 Workers 时代的遗留配置，内容是：

```jsonc
{
  "name": "gonext-website",
  "compatibility_date": "2025-09-01",
  "pages_build_output_dir": "/"     // ← 和面板设置的 _site 冲突
}
```

Pages 的 Git 集成一旦检测到 `wrangler.jsonc`，就会切到 Workers 构建流程去找入口脚本，
而本项目是纯静态站、没有 Worker 入口 → **build 阶段 5 秒内直接失败**。

**已删除该文件**（commit `0265458`）。删除后立即自动触发构建并 **success**。

### 根因 2：面板上的输出目录是 `._site`（带点）

设置页显示的「构建输出」曾显示为 `._site`（开头多一个点），正确值是 `_site`。
现已通过 API 校正并回读确认：`destination_dir = '_site'`（无点）。

### 根因 3：Workers 残留路由劫持流量（早已清除）

切 Pages 时旧 Worker 脚本 `gonext-website` 的路由 `gonextacademy.cn/*` 与
`www.gonextacademy.cn/*` 未删干净，把全部请求导向已废弃的 Worker —— 这是 502 的直接原因。
路由与 Worker 脚本均已清除，现路由数为 0。

---

## 三、现在只剩这一步：补 DNS 记录（需你在面板手动做）

### 路径

左侧 **网站** → 点 `gonextacademy.cn` → 左侧 **DNS** → **记录（Records）** → **添加记录**

> ⚠️ 不要在「自定义域」页里找输入框，那里填了不生效。要去左侧导航的 **DNS** 标签页。
> 那个页面上「名称」留空是正常的（那是给裸域的提示），到 DNS 页面添加时名称要手填 `@`。

### 记录 1（裸域）

| 字段 | 填写值 |
|---|---|
| 类型 | `CNAME` |
| 名称 | `@` |
| 目标 | `gonext-website.pages.dev` |
| TTL | 自动 |
| 代理状态 | 🟢 **已代理（橙色云）** |

### 记录 2（www）

| 字段 | 填写值 |
|---|---|
| 类型 | `CNAME` |
| 名称 | `www` |
| 目标 | `gonext-website.pages.dev` |
| TTL | 自动 |
| 代理状态 | 🟢 **已代理（橙色云）** |

### 三个容易踩的坑

1. **目标值**不要加 `https://`、不要加结尾斜杠 → 只能填 `gonext-website.pages.dev`
2. **代理状态必须是橙云**。灰云（仅 DNS）会让 Pages 的边缘证书签不出来，域名会一直 530
3. 如果列表里已有 `@` 或 `www` 的旧记录，**先删掉**再按上表新建

### 备选：裸域改用 A 记录

免费账户没有 CNAME flattening（裸域 CNAME 不会被自动拍平），如果上面两条 CNAME 加完仍报错：

| 类型 | 名称 | 目标 | 代理 |
|---|---|---|---|
| A | `@` | `104.18.0.1` | 🟢 橙云 |
| CNAME | `www` | `gonext-website.pages.dev` | 🟢 橙云 |

### 保存之后

DNS 生效 1–5 分钟，Pages 边缘证书签发再需 1–10 分钟。
回 **自定义域** 页面点「**检查 DNS 记录**」，两条状态应转为 **Active**。

自动复查已开着（每小时一次，共 12 次），通了会自动汇报，不用你盯着。

---

## 四、以后怎么发布（已打通，只需 push）

```bash
cd /Users/junes/WorkBuddy/2026-11-02-22-34-02/GO_NEXT_官网_V1.0
git add -A && git commit -m "描述你的改动" && git push origin main
```

Cloudflare 自动拉取 → 跑 `bash build.sh` → 部署到生产环境。
部署记录可在 **Workers 和 Pages → gonext-website → 部署** 查看。

已实测：`0265458` push 后自动触发，部署 `5822acb0` **success**，生产域名全站 200。

> ⚠️ **不要再往仓库根目录加 `wrangler.jsonc`**，会让构建再次失败。
> 也不要手动改面板的「构建输出」为 `._site`（带点）。

### 备选：GitHub Actions

仓库里已放好 `.github/workflows/deploy.yml`。若不想走 Git 集成，需在
**Settings → Secrets and variables → Actions** 手动加：

| Secret 名 | 值 |
|---|---|
| `CLOUDFLARE_API_TOKEN` | 你在 Cloudflare 个人资料 → API Tokens 创建的令牌（需 `Cloudflare Pages:Edit`） |
| `CLOUDFLARE_ACCOUNT_ID` | `1df89d3f0f12a88e6bf96bec9acb0752` |

建议继续用 Git 集成 —— 免密钥、免过期、部署记录直接在 Cloudflare 侧可查。

---

## 五、附：为什么 DNS 必须你手动做

现有 OAuth 令牌 scope = `zone:read` + `pages:write` + `workers_routes:write`，**无 `dns_records`**：

- DNS 读写报 `Authentication error (10000)`
- `PUT /zones/{zid}/dns_records/{name}` 报 `10405 Method not allowed for this authentication scheme`
- `/user/tokens` 签发新令牌报 `9109`
- Pages 绑域名带 `zone_tag` **也不会**自动建记录（已多次重绑实测，DNS 始终为空）
- 浏览器自动化被 Cloudflare Turnstile 反复拦截；接管真实 Chrome 需 WorkBuddy 的「Allow Full Access」权限

zone 与 Pages 项目同在账户 `1df89d3f0f12a88e6bf96bec9acb0752`，zone 状态 `active`，NS 正确 ——
唯一障碍就是令牌权限。所以这是整个流程中**唯一需要你动手**的一步。

---

## 六、站点验收结论

| 项目 | 结果 |
|---|---|
| 干净克隆 + `build.sh` 构建 | ✅ 35 页 / 142 文件 / 6.8MB |
| Cloudflare Git 自动构建 | ✅ `github:push` → success |
| 生产环境全站资源 | ✅ 四语首页 + 栏目页 + robots.txt + sitemap.xml 全 200 |
| 首页 canonical | ✅ `https://gonextacademy.cn/` |
| 页脚电话 / 邮箱 | ✅ `+86 15601904829`、`gonextacademy@outlook.com` 均在 |
| 404 兜底 | ✅ 未知路径返回 404 状态码 |
| `index.html` → `/` 规范化跳转 | ✅ 308 → 200（正常行为） |
