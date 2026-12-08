# 文明VI领袖分层

一个静态小站：给《席德·梅尔的文明VI》里的领袖做自己的强度分层。五个层级从上到下是 **夯**、**顶级**、**人上人**、**NPC**、**拉完了**。把领袖拖进分层，或在触屏上先点领袖再点分层。结果保存在浏览器本地，也可以导出成图片。

名单覆盖本体、全部资料片 / DLC、新纪元季票、领袖季票和尤里乌斯·凯撒包，共 **77** 位可选领袖。同一人物的不同形态各算一张，例如泰迪·罗斯福（进步党）与泰迪·罗斯福（莽骑兵）、凯瑟琳·德·美第奇（黑王后）与凯瑟琳·德·美第奇（寻欢作乐）。阿基坦的埃莉诺和忽必烈各能领导两个文明，官方百科把它们分成两条，这里也各用两张卡片。情景模式里不能在标准对局选择的人物没有收录。

中文名使用游戏简体中文文明百科里的官方译名，文明名写在卡片下方。

## 本地打开

需要通过本地服务器打开（页面会请求 `data/leaders.json`）：

```bash
python3 -m http.server 8080
```

然后访问 <http://localhost:8080>。

## 部署到 GitHub Pages

仓库里的 [`.github/workflows/pages.yml`](.github/workflows/pages.yml) 会在 `main` 分支有推送时，用 GitHub Actions 发布站点。

**合并到 `main` 之前**，请先打开仓库的 **Settings → Pages → Source**，把来源设为 **GitHub Actions**。没有这一步，合并后的工作流无法发布页面。

发布地址：<https://celliniatexas0601.github.io/civ6-leader-tier-list/>

## 增加新领袖

领袖数据集中在 [`data/leaders.json`](data/leaders.json)。追加一条，并把头像放到 `assets/avatars/`：

```json
{
  "id": "example",
  "name": "示例",
  "en": "Example",
  "civ": "文明",
  "avatar": "assets/avatars/example.png"
}
```

`id` 使用小写英文和连字符，并与头像文件名一致。`name` 用简体中文官方译名，`civ` 用文明名。保存后刷新即可，尚未被分层的新领袖会出现在领袖池。

## 头像来源与版权

头像下载自公开的 [Civilization Wiki「Leader icons (Civ6)」分类](https://civilization.fandom.com/wiki/Category:Leader_icons_(Civ6))（Fandom），是游戏内领袖图标的社区归档，放在本仓库 `assets/avatars/` 里是为了避免外链失效。

简体中文领袖名与文明名对照游戏内文明百科的简体中文文本（可见于 [civilopedia.net 简体中文](https://www.civilopedia.net/zh-CN/gathering-storm/civilizations/)）。

《席德·梅尔的文明VI》的领袖名称、形象与相关美术资源版权归 **Firaxis Games** 与 **2K** 所有。本站是粉丝向非官方工具，与上述权利人无关。

## 许可证

[MIT License](LICENSE) **只覆盖本仓库的代码**（页面、脚本、样式和工作流）。它不覆盖 `assets/avatars/` 里的任何领袖美术。

拖拽使用 [SortableJS](https://github.com/SortableJS/Sortable) 1.15.6（MIT），导出图片使用 [html-to-image](https://github.com/bubkoo/html-to-image)（MIT）。这两份库放在 `vendor/`。
