# Zhu Markdown

一个可以本地测试、后续部署到 VPS 的在线 Markdown 编辑和管理系统。

## 当前功能

- 左侧目录树
- 新建 Markdown 文档
- 新建目录
- 删除文档或目录
- Markdown 正文编辑
- Markdown 实时预览
- 保存到本地文件夹
- 手动提交并推送到 GitHub

## 本地启动

```bash
npm install
npm run dev
```

然后访问：

```txt
http://localhost:3000
```

默认 Markdown 文件保存目录：

```txt
data/markdown
```

也可以通过环境变量修改：

```bash
MARKDOWN_ROOT=/你的/markdown/目录 npm run dev
```

Windows PowerShell 示例：

```powershell
$env:MARKDOWN_ROOT="D:\markdown-docs"
npm run dev
```

## GitHub 推送测试

### 方式一：只测试本地 Git

直接在页面点击「推送到 GitHub」，系统会自动在 `data/markdown` 初始化 Git 仓库并提交。

如果没有配置远程仓库，会提示：

```txt
已提交到本地 Git，但还没有配置 GitHub 远程仓库。
```

### 方式二：配置 GitHub 仓库

进入 Markdown 保存目录：

```bash
cd data/markdown
git init
git remote add origin git@github.com:你的用户名/你的仓库.git
```

然后回到页面点击：

```txt
推送到 GitHub
```

## VPS 部署前建议

正式部署到 VPS 时建议：

1. 使用独立数据目录，例如 `/data/markdown`
2. 使用 SSH key 连接 GitHub
3. 给网站增加登录保护
4. 使用 Docker 或 PM2 运行服务
5. 配置 Nginx 和 HTTPS

## 下一步计划

- 增加登录
- 增加重命名功能
- 增加自动保存
- 增加定时推送 GitHub
- 增加 Docker 部署配置
