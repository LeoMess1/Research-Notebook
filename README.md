# Research Notebook · 研迹

一个用于整理论文、阅读批注、思路卡片与研究线索的个人知识库。

## 仓库与 GitHub Pages 的区别

- **Repository（仓库）**保存网站源码、修改记录和自动发布配置。
- **GitHub Pages（网页）**是 GitHub 根据仓库源码生成的公开网站。
- 修改仓库的 `main` 分支后，GitHub Actions 会自动重新构建并更新网页。

仓库地址：<https://github.com/LeoMess1/Research-Notebook>

网站发布后将位于：<https://leomess1.github.io/Research-Notebook/>

## 数据说明

网站中的示例论文和界面源码公开可见。用户在网页里新建的思路卡片使用浏览器本地存储，只保存在当前设备，不会提交到 GitHub。

## 本地运行

需要 Node.js 22 或更高版本。

```bash
npm install
npm run dev
```

生成 GitHub Pages 静态文件：

```bash
npm run build:pages
```
