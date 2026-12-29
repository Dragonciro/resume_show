# CIRO ZU — Personal Portfolio

以滚动驱动的视频简历网页。滚动页面（滚轮 / 手指滑动）即可让背景视频前进、回溯、暂停。

## 文件结构

```
├── index.html          # 页面结构
├── style.css           # 样式（简约黑 + 响应式）
├── script.js           # 滚动 ↔ 视频时间轴交互逻辑
└── assets/
    └── background.mp4  # 背景视频
```

## 本地预览

直接双击 `index.html` 即可打开；视频交互建议用本地服务器查看：

```bash
npx serve .
# 或
python -m http.server 8000
```

## 部署到 GitHub Pages

1. 在 GitHub 上新建一个公开仓库（例如 `portfolio`），不要勾选初始化 README。
2. 将本文件夹内全部内容（index.html、style.css、script.js、assets/）上传到仓库。
   - 网页端：仓库页面点 `Add file → Upload files` 拖入即可（单个文件需小于 25MB，本视频 14MB 可直接上传）。
   - 或命令行：
     ```bash
     git init
     git add .
     git commit -m "init portfolio"
     git branch -M main
     git remote add origin https://github.com/<你的用户名>/portfolio.git
     git push -u origin main
     ```
3. 仓库 `Settings → Pages → Build and deployment`，Source 选择 `Deploy from a branch`，分支选 `main`、目录选 `/ (root)`，保存。
4. 等待 1~2 分钟，访问 `https://<你的用户名>.github.io/portfolio/` 即可看到网站。

> 视频较大时首次加载会稍慢；如需优化，可将 mp4 压缩至 5~8MB（保持 H.264 编码）。
