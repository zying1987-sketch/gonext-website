#!/usr/bin/env bash
# Cloudflare Pages 构建脚本（GitHub 自动发布用）
#
# 仓库根目录即最终静态站点，本脚本只做一件事：
# 把「可公开内容」挑选到 _site/ 作为 Cloudflare Pages 的输出目录，
# 剔除仓库说明、构建配置、内部文档等不该外发的文件。
#
# 用法：
#   bash build.sh
# 输出：
#   _site/  ← Cloudflare Pages 的 Build output directory

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$ROOT/_site"

cd "$ROOT"

echo "==> 清理输出目录"
rm -rf "$OUT"
mkdir -p "$OUT"

echo "==> 复制站点文件"
# 站点内容目录（多语言 + 栏目 + 资源）
for d in assets en ja de about contact ecosystem insights manufacturing-ai robotics; do
  [ -d "$d" ] && cp -R "$d" "$OUT/"
done

# 根级公开文件
for f in index.html 404.html robots.txt sitemap.xml _headers _redirects; do
  [ -f "$f" ] && cp "$f" "$OUT/"
done

echo "==> 校验"
html=$(find "$OUT" -name '*.html' | wc -l | tr -d ' ')
echo "    HTML 页面：$html"
[ "$html" -lt 30 ] && { echo "    页面数异常（$html），中止构建"; exit 1; }

# 关键文件必须存在
for f in index.html 404.html _headers _redirects robots.txt sitemap.xml; do
  [ -f "$OUT/$f" ] || { echo "    缺少 $f，中止构建"; exit 1; }
done

echo "==> 完成，输出目录：$OUT"
