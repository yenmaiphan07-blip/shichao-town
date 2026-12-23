# 拾潮镇 · 九夜全书

中文版离线互动游戏，当前版本为 **v1.6.0 回声灯塔**。从海边捡到一封旧信开始，和三只猫一起走过九个夜晚。

## 开始游戏

下载仓库并解压，保持解压目录结构，在浏览器里打开根目录的 `index.html` 即可离线游玩。第一次来可以从第一夜开始。首页还能直接进入失物夜班室、两岸一步、月光验票员、潮印铺和潮间电台。

在「存档」中导出进度，换设备或升级版本后再读入。不同浏览器或文件路径可能会隔离本地存储。

## 2026-12-24 · 回声灯塔

第一夜读完三封信，升满潮再退到底，摸白猫拿钥匙。老玩家可以从第一夜手记登塔。按每艘船的约定回应上排来灯，可点灯或按 1、2、3。没有倒计时。点错保留正确部分，「指路」再「代发」可过一盏。船册能慢放、换船或回岸。换船会重新开始该题，直接离开游戏则保留当前进度。

- 接回任意三艘船后，在船册进入自由发报。编八拍，变换后寄出，在潮间电台的「换曲」选择「灯塔回声」。
- 六艘船都靠岸后，第六夜手记里会有第七张回执。灯塔不影响九夜通关要求。
- 第一夜增加单击读信和调潮，缓存小镇背景，拖动结束再写入潮位。旧版进度可导入，升级前建议先导出。
- 设计参考 [Rhythm Doctor](https://store.steampowered.com/app/774181/Rhythm_Doctor/) 用重复动作建立节奏感，以及 [Baba Is You](https://store.steampowered.com/app/736260/Baba_Is_You/) 让玩家改变规则。这里用同一排灯演示多种回信规则，允许无时限试错和自由编曲。画面、故事与灯号均独立创作。

## 开发

- `source/book.html` 管理全书首页、进度和跨章交互。
- `source/1.html` 至 `source/9.html` 为九夜正篇，10 至 14 为番外。
- `index.html` 与同级的 `media/` 文件夹共同组成直接可玩的版本。单独复制网页时，请先按下方步骤打包。
- `backup14.json` 、`local14.json`、`backup15.json` 和 `local15.json` 是自动测试生成的旧版存档样例。
- `preview.cjs` 可配合 FFmpeg 生成屋顶试播视频。

使用 Python 3.10+ 和 Node.js 24。在项目根目录运行以下命令，生成包含全部媒体的单文件离线版 `build.html` 并执行模拟交互和画布测试。只需要生成单文件时，直接运行其中的 Python 命令即可。

```sh
npm install
python manage.py pack index.html build.html
node verify.cjs build.html
```

打包工具只创建新文件。请保留仓库原有的分卷入口及媒体目录。运行 `npm test` 可直接测试当前整合版。

修改 source 后运行 `python manage.py web index.html preview.html`，在同级目录执行 `node verify.cjs preview.html`。通过后用 preview.html 替换 index.html，再构建单文件。
