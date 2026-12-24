# Galaxy Christmas Tree · 专属星河粒子圣诞树

零构建、纯静态 3D 交互式星河粒子圣诞树（Three.js r170 + 自定义 GLSL 着色器 + Web Audio 音乐盒与烟花音效 + MediaPipe 懒加载手势交互），已针对 **GitHub Pages 在线 HTTPS 部署** 与 **手机竖屏浏览** 做好适配。

---

## 一、部署到 GitHub Pages（手机随时随地打开，支持摄像头手势）

无需安装 Git 或 Node.js，在浏览器就能完成：

1. 登录 [GitHub](https://github.com/)，点击右上角 **`+` → `New repository`**。
2. 仓库名填如 `galaxy-christmas-tree`，可见性选 **`Public`**（免费版 GitHub Pages 需要公开仓库），勾选 `Add a README file` 或留空均可，点 **`Create repository`**。
3. 进入新建的仓库，点击 **`Add file` → `Upload files`**，把本项目里的以下文件/文件夹拖拽进去（注意把文件夹直接拖入以保留 `js/` 与 `photos/` 目录结构）：
   - `index.html`
   - `styles.css`
   - `customize.js`
   - `.nojekyll`
   - `js/`（整个文件夹）
   - `photos/`（整个文件夹）
   *(注：`启动圣诞树.bat` 和 `start-server.ps1` 仅用于电脑本地预览，传不传都不影响线上网页。)*
4. 点击页面底部的 **`Commit changes`** 完成上传。
5. 进入仓库顶部 **`Settings` → 左侧 `Pages`**：
   - `Source` 选择 **`Deploy from a branch`**
   - `Branch` 选择 **`main`**（若默认是 `master` 就选 `master`），目录选 **`/ (root)`**，点 **`Save`**。
6. 等待约 30 秒 ~ 2 分钟刷新 Pages 页面，顶部会出现你的专属 HTTPS 网址：
   `https://你的GitHub用户名.github.io/galaxy-christmas-tree/`
   直接发到手机微信或浏览器即可打开，且 HTTPS 下支持**手机摄像头手势交互**！

---

## 二、后续想修改内容，会影响吗？

**完全不影响，网址保持不变，随时改随时自动更新！**

- **改标题 / 默认主题 / 冬日祝福 / 烟花文字 / 预设照片**：
  - 只需要改根目录的 [`customize.js`](customize.js)！
  - 你甚至可以直接在 GitHub 网页点开 `customize.js` → 点右上角「铅笔」编辑 → 把 `configVersion` 数字 `+1` → 点 `Commit changes`，约 1 分钟后全球生效。
- **挂上你自己的照片让别人一打开就能看到**：
  - 把照片上传到仓库的 `photos/` 文件夹（建议压缩至 1MB 以内，手机打开更快），再把路径写进 `customize.js` 的 `presetPhotos` 数组即可。
- **改代码或样式（`styles.css` / `js/*.js`）**：
  - 本地改完后通过 `Upload files` 覆盖同名文件（或用 Git 推送），并可把 `index.html` 里的 `?v=2` 改成 `?v=3` 让手机端立即清除旧缓存。

---

## 三、电脑本地预览

- **推荐**：双击 `启动圣诞树.bat`（自动用 Windows PowerShell 在 `http://127.0.0.1:8788/` 打开）。
- **直接打开**：双击 `index.html` 也可直接预览（除浏览器限制 `file://` 下的摄像头手势外，其余功能均正常）。

---

## 四、功能与快捷键

- **四套主题**：经典绿金 / 粉金星河 / 冰蓝极光 / 紫罗兰星云
- **交互模式**：螺旋开场聚合（`✦`）、星云散开/聚合成树、点击画布撒星光、3D 粒子烟花秀（含 `3 → 2 → 1` 倒计时与自定义烟花文字）
- **祝福与相册**：点击顶部文字直接改标题；点击「祝福」编辑冬日祝福并触发手写打字机；最多 25 张照片挂件（支持 `customize.js` 预设 + 访客本地上传）及 1080×1440 高清圣诞海报导出
- **快捷键**：`Space` 暂停旋转 · `I` 重播开场 · `X` 星云/成树 · `R` 重置视角 · `H` 收起/展开控制栏 · `M` 音乐开关 · `N` 切歌 · `G` 照片 · `F` 全屏
