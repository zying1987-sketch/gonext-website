# GO NEXT 官网 · 上线剩余操作指引

> 状态：源站已就绪（https://gonext-website.pages.dev 返回 200），域名解析待补两条记录。
> 生成时间：2026-12-07

---

## 一、当前进度总览

| 项目 | 状态 | 说明 |
|---|---|---|
| 代码仓库 | ✅ 已完成 | https://github.com/zying1987-sketch/gonext-website |
| Cloudflare Pages 项目 | ✅ 已完成 | `gonext-website`，生产分支 `main` |
| 临时预览地址 | ✅ 可访问 | https://gonext-website.pages.dev （200） |
| 构建配置 | ✅ 已配置 | 构建命令 `bash build.sh`，输出目录 `_site` |
| 站点内容 | ✅ 已完成 | 35 个 HTML 页面（中文 / EN / JA / DE） |
| Workers 残留路由 | ✅ 已清除 | 原先劫持 apex 与 www 全部流量，导致 502 |
| 区域 NS 解析 | ✅ 正常 | 已指向 Cloudflare（elijah / heidi.ns.cloudflare.com） |
| **DNS 记录** | ❌ **待补** | **两条记录都不存在 → 域名打不开** |
| **Pages 自定义域校验** | ⏳ 等待 | 状态 `pending`，报 `CNAME record not set` |
| **GitHub 自动发布** | ⏳ 待接 | 需在 Cloudflare 面板点一次 GitHub App 授权 |

---

## 二、第一步：补 DNS 记录（必须，最关键）

登录 Cloudflare → 左侧 **网站** → 选 `gonextacademy.cn` → 左侧 **DNS** → **添加记录**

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

> ⚠️ **注意**：
> - 两条记录的「目标」都是 `gonext-website.pages.dev`，不要写成 `https://`，不要带结尾斜杠
> - 代理状态必须保持「已代理」（橙色云朵），灰色云会导致 Pages 证书无法签发
> - 如果列表里已经有 `@` 或 `www` 的旧记录（之前留下的占位 A 记录），先删掉再按上表新建

### 保存后

DNS 生效通常 1–5 分钟，Cloudflare 自定义域证书签发再需 1–10 分钟。

我这边会自动复查。也可以自己看：

```
Cloudflare → Workers 和 Pages → gonext-website → 自定义域
```

两个域名都应从 `pending` 变为 **Active**。

---

## 三、第二步：接通 GitHub 自动发布

目标：以后只要 `git push origin main`，Cloudflare 自动构建并发布，**不需要再手动跑任何命令**。

### 操作路径

1. Cloudflare → **Workers 和 Pages** → 点进 `gonext-website` 项目
2. 顶部标签选 **设置（Settings）** → 左侧 **Git 集成（Git Integrations）**
3. 点 **连接到 Git / Connect to Git**
4. 选择 **GitHub** → 会跳转到 GitHub 授权页
5. GitHub 侧确认：
   - 账号选 **zying1987-sketch**
   - 仓库权限选 **Only select repositories** → 勾选 **gonext-website**
   - 或选 `All repositories`
   - 点 **Install / Save**
6. 回到 Cloudflare，选择仓库 `zying1987-sketch/gonext-website`，生产分支选 `main`
7. 保存

### 确认 Cloudflare 侧的构建设置

回到项目 **设置 → 构建 & 部署**，应该是：

| 字段 | 值 |
|---|---|
| 框架预设 | `None` |
| 构建命令 | `bash build.sh` |
| 构建输出目录 | `_site` |
| 根目录 | `/`（留空） |

> 这三项我已经通过 API 配好了，正常情况下不用改。

### 装好后验证

任意改一处站点内容并推送：

```bash
cd /Users/junes/WorkBuddy/2026-11-02-22-34-02/GO_NEXT_官网_V1.0
echo "<!-- auto-deploy check $(date) -->" >> index.html
git add -A && git commit -m "test: 触发自动发布" && git push origin main
```

然后在 Cloudflare 项目页看 **部署（Deployments）** 是否出现新的构建记录。

---

## 四、备选方案：GitHub Actions（如果不用 Git 集成）

我已经在仓库里放了工作流 `.github/workflows/deploy.yml`（已推送到 main）。
如果你更想用 GitHub Actions 而非 Cloudflare Git 集成，需要手动设置两个 Secrets：

**仓库路径**：GitHub → `gonext-website` 仓库 → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**

| Secret 名 | 值 |
|---|---|
| `CLOUDFLARE_API_TOKEN` | 你在 Cloudflare 个人资料 → API Tokens 创建的令牌（需 `Cloudflare Pages:Edit` + `DNS:Edit`） |
| `CLOUDFLARE_ACCOUNT_ID` | `1df89d3f0f12a88e6bf96bec9acb0752` |

> 两种方式选其一即可，都可用。建议用 Git 集成 —— 免密钥、免过期、部署记录直接在 Cloudflare 侧可查。

---

## 五、附：本次已修复的两个隐藏故障

1. **Workers 残留路由劫持流量**
   之前切 Pages 时，旧 Worker 脚本 `gonext-website` 的路由 `gonextacademy.cn/*` 与 `www.gonextacademy.cn/*` 还在，
   把全部请求导向已废弃的 Worker —— 这就是 502 的直接原因。路由与 Worker 脚本均已清除。

2. **Cloudflare OAuth 令牌缺 DNS 写权限**
   现有令牌 scope 为 `zone:read` + `pages:write`，DNS 读写报 `Authentication error (10000)`，
   且 `/user/tokens` 拒绝签发新令牌（9109）。这就是必须走控制台加记录的原因。
