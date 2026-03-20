# 时钟应用

将旧 iPhone 变成全屏常亮时钟。

**[在线体验](https://bandly.github.io/myclock)**

## 功能特性

- ⏰ **全屏时钟** - 24小时制，实时秒数更新
- 📅 **日期显示** - 中文格式年月日 + 星期
- 🌡️ **天气显示** - 基于地理位置的实时天气
- 🌙 **双主题** - 深色/浅色主题一键切换
- 🔆 **屏幕常亮** - Wake Lock API + Canvas 视频双保险
- 📱 **PWA 支持** - 可添加到 iOS 主屏幕，全屏运行
- 📐 **刘海屏适配** - 完美适配 iPhone X 及以上机型

## 快速开始

### 方法一：本地服务器

```bash
# Python（推荐）
python3 -m http.server 8080

# Node.js
npx serve -p 8080

# PHP
php -S localhost:8080
```

然后在浏览器访问 `http://localhost:8080`

### 方法二：直接打开

双击 `index.html` 即可在浏览器中运行（天气功能需要 HTTP 环境）。

## iOS 安装指南

### 1. 确保网络连通

iPhone 和电脑需在同一 WiFi 网络下。

### 2. 获取电脑 IP

```bash
# macOS/Linux
ifconfig | grep "inet " | grep -v 127.0.0.1

# Windows
ipconfig
```

### 3. Safari 访问

在 iPhone Safari 中打开 `http://你的电脑IP:8080`

### 4. 添加到主屏幕

1. 点击分享按钮
2. 选择「添加到主屏幕」
3. 命名为「时钟」，点击添加
4. 从主屏幕启动应用

### 5. 激活常亮

首次打开时，**点击屏幕一次**激活常亮功能。

## 使用说明

| 操作 | 效果 |
|------|------|
| 点击屏幕 | 激活/重新激活常亮功能 |
| 点击右下角按钮 | 切换深色/浅色主题 |

## 技术栈

- **HTML5** - 语义化结构
- **CSS3** - CSS 变量主题系统、响应式布局
- **JavaScript** - 原生 ES6+，无框架依赖
- **Open-Meteo API** - 免费天气数据
- **PWA** - manifest.json 配置

## 文件结构

```
myclock/
├── index.html        # 入口页面
├── app.js            # 核心逻辑
├── style.css         # 样式文件
├── manifest.json     # PWA 配置
├── icon.png          # 应用图标
├── icon.svg          # 矢量图标
├── generate-icon.html# 图标生成工具
└── README.md         # 项目文档
```

## 兼容性

| 平台 | 最低版本 |
|------|----------|
| iOS Safari | 12.0+ |
| Wake Lock API | iOS 16.4+ |
| 其他浏览器 | 现代浏览器 |

> 注：iOS 16.4 以下设备会自动使用 Canvas 视频方案实现常亮。

## 隐私说明

- 不收集任何用户数据
- 地理位置仅用于获取天气，不存储
- 天气 API 使用免费的 Open-Meteo，无需注册

## 许可证

MIT License