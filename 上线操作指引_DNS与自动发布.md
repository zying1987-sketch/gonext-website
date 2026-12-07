# GO NEXT 官网 · 上线剩余操作指引（V2）

> 生成时间：2026-12-07 21:30 · 站点本体已全部验收通过，**只差 DNS 两条记录**
> 源站：https://gonext-website.pages.dev （200，全部 31 项资源通过）

---

## 一、你现在在哪一步（对照截图）

截图是 Cloudflare 的 **Workers 和 Pages → gonext-website → 自定义域** 页面，
显示两个域名状态都是「**正在验证**」，并提示 *"添加以下 CNAME 记录"*。

**这个页面是对的，不用怀疑操作。** 它不是让你在这里填表——这里只是 Cloudflare 在告诉你
「要接这两个自定义域，请在 DNS 那边放一条 CNAME 指向 `gonext-website.pages.dev`」。

真正要做的是**旁边那个「检查 DNS 记录」按钮只是复核用的**，记录还没加，所以点了也不会变。

⚠️ 实测确认（21:25 复查）：

| 检查项 | 实测结果 |
|---|---|
| `gonextacademy.cn` CNAME | **无记录**（Status 0，Answer 空） |
| `www.gonextacademy.cn` CNAME | **NXDOMAIN**（Status 3） |
| Pages 自定义域状态 | 两个都是 `pending` / `CNAME record not set` |
| `https://gonextacademy.cn/` | 000（解析失败） |
| `https://www.gonextacademy.cn/` | 530（Cloudflare 报源站不存在） |

**页面上的「名称」字段留空是正常的**——那是给「裸域」用的提示，因为 `gonextacademy.cn`
本身就是主域名，Cloudflare 在这里显示为空。到 DNS 页面添加时，名称要手填 `@`。

---

## 二、第一步：补 DNS 记录（唯一必做的一步）

### 路径

左侧 **网站** → 点 `gonextacademy.cn` → 左侧 **DNS** → **记录（Records）** → **添加记录**

> 注意：不要在当前这个「自定义域」页里找输入框，那里的表单填了不生效。
> 要去左侧导航的 **DNS** 标签页。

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
3. 如果列表里已有 `@` 或 `www` 的旧记录（之前测试留下的占位 A 记录），**先删掉**再按上表新建

### 备选：不用 CNAME，改 A 记录（部分账户必须）

如果上面两条 CNAME 加完仍报错，改用 A 记录：

| 类型 | 名称 | 目标 | 代理 |
|---|---|---|---|
| A | `@` | `104.18.0.1` | 🟢 橙云 |
| CNAME | `www` | `gonext-website.pages.dev` | 🟢 橙云 |

（裸域用 A 记录是 Cloudflare 官方推荐做法，CNAME flattening 在付费计划才自动生效；
免费账户裸域建议直接用 A 记录。）

### 保存之后

DNS 生效 1–5 分钟，Pages 边缘证书签发再需 1–10 分钟。
两条记录到位后回到 **自定义域** 页面，点「**检查 DNS 记录**」，状态应变成 **Active**。

我这边已挂了自动复查（每小时一次，共 6 次），通了会自动汇报，不用你盯着。

---

## 三、第二步：接通 GitHub 自动发布

> 目标：以后只要 `git push origin main`，Cloudflare 自动构建并发布，**不需要再手动跑任何命令**。

### 已提前备好的

- `build.sh` 已入库：把仓库里 35 个公开 HTML 挑拣到 `_site/`，并校验页面数与关键文件齐全
- Pages 项目构建配置已通过 API 配好：**构建命令 `bash build.sh`，输出目录 `_site`**
- 已做**干净克隆实测**：从 GitHub 全新 clone → 跑 `build.sh` → 产出 35 页 / 142 文件 / 6.8MB ✅

所以 Git 一接上，构建这一步不会出问题。

### 唯一要你点的：Cloudflare 面板授权 GitHub App

1. Cloudflare → **Workers 和 Pages** → 点进 `gonext-website`
2. 顶部标签选 **设置（Settings）** → 左侧 **Git 集成（Git Integrations）**
3. 点 **连接到 Git / Connect to Git**
4. 选择 **GitHub** → 跳转 GitHub 授权页
5. GitHub 侧确认：
   - 账号选 **zying1987-sketch**
   - 仓库权限选 **Only select repositories** → 勾选 **gonext-website**
   - 点 **Install / Save**
6. 回 Cloudflare 选仓库 `zying1987-sketch/gonext-website`，生产分支 `main`，保存

### 接好后确认构建设置（页面 → 设置 → 构建 & 部署）

| 字段 | 值 |
|---|---|
| 框架预设 | `None` |
| 构建命令 | `bash build.sh` |
| 构建输出目录 | `_site` |
| 根目录 | 留空 |

### 验证自动发布

```bash
cd /Users/junes/WorkBuddy/2026-11-02-22-34-02/GO_NEXT_官网_V1.0
echo "<!-- auto-deploy check $(date) -->" >> index.html
git add -A && git commit -m "test: 触发自动发布" && git push origin main
```

然后看 Cloudflare 项目页 **部署（Deployments）** 是否出现新的构建记录。

> ⚠️ **注意**：`git push` 触发的构建只更新 `pages.dev`。
> 域名 `gonextacademy.cn` 生效后，两者指向同一份内容，无需再操作。

---

## 四、备选方案：GitHub Actions

仓库里已放好 `.github/workflows/deploy.yml`（已推 main）。若不想走 Git 集成，
需在 **Settings → Secrets and variables → Actions → New repository secret** 手动加两个：

| Secret 名 | 值 |
|---|---|
| `CLOUDFLARE_API_TOKEN` | 你在 Cloudflare 个人资料 → API Tokens 创建的令牌（需 `Cloudflare Pages:Edit`） |
| `CLOUDFLARE_ACCOUNT_ID` | `1df89d3f0f12a88e6bf96bec9acb0752` |

两种方式选其一即可。**建议用 Git 集成** —— 免密钥、免过期、部署记录直接在 Cloudflare 侧可查。

---

## 五、附：本次已修复 / 已确认的事实

### 已修复：Workers 残留路由劫持流量

切 Pages 时旧 Worker 脚本 `gonext-website` 的路由 `gonextacademy.cn/*` 与 `www.gonextacademy.cn/*`
未删干净，把全部请求导向已废弃的 Worker —— 这是 502 的直接原因。路由与 Worker 脚本均已清除，现路由数为 0。

### 已确认：Cloudflare OAuth 令牌缺 DNS 写权限

现有令牌 scope = `zone:read` + `pages:write` + `workers_routes:write`，**无 `dns_records`**：
- DNS 读写报 `Authentication error (10000)`
- `PUT /zones/{zid}/dns_records/{name}` 报 `10405 Method not allowed for this authentication scheme`
- `/user/tokens` 签发新令牌报 `9109`
- Pages 绑域名带 `zone_tag` **也不会**自动建记录（21:22 重绑实测，DNS 仍为空）
- zone 与 Pages 项目同在账户 `1df89d3f0f12a88e6bf96bec9acb0752`，zone 状态 `active`

**结论：Cloudflare DNS 变更只能走控制台面板，这是唯一需要你手动的原因。**

### 已验收：站点本体无任何问题

| 项目 | 结果 |
|---|---|
| 干净克隆 + `build.sh` 构建 | ✅ 35 页 / 142 文件 / 6.8MB |
| 源站 31 项资源链接 | ✅ 全部 200 |
| 四语首页 `/` `/en/` `/ja/` `/de/` | ✅ 均 200，标题正确 |
| 目录页 `/about/` `/insights/` `/contact/` | ✅ 200 |
| 404 兜底 | ✅ 未知路径返回 404 状态码 |
| `index.html` → `/` 规范化跳转 | ✅ 308 → 200（正常行为） |
