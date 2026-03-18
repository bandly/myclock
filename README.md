# 时钟应用

将旧iPhone变成全屏常亮时钟。

## 使用方法

### 1. 启动本地服务器

```bash
# 方法1: Python
python3 -m http.server 8080

# 方法2: Node.js (需要先安装 serve)
npx serve -p 8080

# 方法3: PHP
php -S localhost:8080
```

### 2. 生成图标（可选）

1. 在浏览器打开 `generate-icon.html`
2. 截图时钟图标
3. 裁剪并保存为 `icon.png`

### 3. iPhone设置

1. 确保iPhone和电脑在同一WiFi网络
2. 在iPhone Safari中打开 `http://你的电脑IP:8080`
3. 点击分享按钮 → "添加到主屏幕"
4. 命名为"时钟"，点击添加
5. 从主屏幕启动应用

### 4. 常亮激活

首次打开应用时，**点击屏幕一次**激活常亮功能。

### 5. 切换主题

点击右下角的 ☀️/🌙 按钮切换深色/浅色主题。

## 功能

- 全屏时钟显示（24小时制）
- 实时秒数更新
- 深色/浅色主题切换
- 自动常亮（Wake Lock API + Canvas视频方案）
- PWA支持，可添加到主屏幕
- 适配iPhone刘海屏