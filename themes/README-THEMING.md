# 二次开发主题指南 (MTPTheme)

每个主题由 `id`、`name`、`author`、`css`（CSS 变量）和 `canvas`（Canvas/SVG 绘图色板）组成。

## 方式一：通过 `.theme.json` 导入
1. 点击页面右上角 **「🎨 主题」**，点击 **「从文件导入 .json」** 或粘贴 JSON 后点击 **「应用文本框 JSON」**。
2. 示例文件见本目录下的 `ocean-blueprint.theme.json`。

## 方式二：通过 JS API 注册
```js
window.MTPTheme.register({
  id: "my-theme",
  name: "我的主题",
  author: "Your Name",
  css: { "--paper": "#...", "--ink": "#...", "--accent": "#..." },
  canvas: { ink: "#...", noteFill: "#...", noteActive: "#...", playhead: "#..." }
});
```

## 背景图片支持 (`background`)
主题 JSON 可选配置 `background` 字段，支持本地上传（Data URI）或远程图片 URL：
```json
"background": {
  "image": "https://example.com/paper-texture.jpg",
  "size": "cover",
  "opacity": 0.25
}
```
