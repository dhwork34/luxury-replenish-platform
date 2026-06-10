# 🚀 部署指南 - Deploy Guide

## 项目已配置好部署配置！

已为您自动生成以下文件：

### 📄 新增文件

1. **vercel.json** - Vercel 部署配置
2. **netlify.toml** - Netlify 部署配置
3. **package.json** - 已添加部署脚本
   - `npm run deploy:vercel`
   - `npm run deploy:netlify`

---

## 🌟 方案二：Vercel 部署（**推荐**，最快 3 分钟）

### 方式 A：网页操作（最简单，零命令行）

1. **登录 [vercel.com](https://vercel.com)（用 GitHub 账号登录）

2. **将项目推送到 GitHub**（如果还没有 Git 仓库）：
   ```powershell
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/你的用户名/你的仓库名.git
   git push -u origin main
   ```

3. **在 Vercel 网站点击 "Add New" → "Project"

4. **选择你的 GitHub 仓库 → 点击 "Import"

5. **配置项（保持默认即可）**：
   - Framework Preset: **Vite** ✨（Vercel 会自动识别）
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

6. **点击 "Deploy"**

7. **等待 1-2 分钟**，完成后会获得网址：
   ```
   https://你的项目名.vercel.app
   ```

8. **把这个网址发给同事，他们直接用浏览器打开即可使用！🎊

---

### 方式 B：命令行部署

1. **安装 Vercel CLI**：
   ```powershell
   npm install -g vercel
   ```

2. **在项目目录执行**：
   ```powershell
   cd C:\Users\Administrator\Desktop\Codex_Spec.md\1\project
   vercel
   ```

3. **首次使用会提示登录**，按提示操作即可

4. **部署到生产环境**：
   ```powershell
   npm run deploy:vercel
   ```

---

## 🌐 方案三：Netlify 部署（同样简单）

### 方式 A：拖拽部署（最傻瓜）

1. **登录 [app.netlify.com](https://app.netlify.com)

2. **找到 "Add new site" → "Deploy manually"

3. **直接把 `dist` **文件夹拖进去**

4. **等待上传完成，立即获得网址！
   ```
   https://随机名字.netlify.app
   ```

### 方式 B：命令行部署

1. **安装 Netlify CLI**：
   ```powershell
   npm install -g netlify-cli
   ```

2. **登录**：
   ```powershell
   netlify login
   ```

3. **部署**：
   ```powershell
   npm run deploy:netlify
   ```

---

## 📦 dist 目录结构（已生成 ✓）

```
dist/
├── index.html           ← 入口文件
└── assets/
    ├── index-*.css      ← 样式文件
    └── *.js           ← 脚本文件
```

---

## 🎯 推荐操作步骤总结

| 步骤 | 操作 | 预计时间 |
|------|------|---------|
| 1 | 推送到 GitHub | 2 分钟 |
| 2 | 登录 Vercel | 1 分钟 |
| 3 | 点击部署 | 1-2 分钟 |
| 4 | **获得网址并发给同事** | **完成！🎉 |

---

## ⚠️ 常见问题

**Q: 部署后路由刷新页面 404？**
A: 已配置好 vercel.json / netlify.toml 的重写规则，不会有这个问题。

**Q: 如何修改网址名称？**
A: 在 Vercel/Netlify 的项目设置里可以修改，例如改成 `luxury-platform.vercel.app`

**Q: 如何绑定自己的域名？**
A: 在项目设置 → Domains 里添加，按提示配置 DNS 即可。

**Q: 数据是本地 mock 数据，同事看到的数据和我一样吗？**
A: 是的，目前所有数据是模拟数据（mock data），所有同事看到的都一样。
   如果需要真实数据，需要配置后端 API 服务。

---

## 🎊 完成！

部署后您的同事只需要：
1. 打开您发的网址（如 https://xxx.vercel.app）
2. 直接在浏览器使用！
