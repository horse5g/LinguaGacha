<div align=center>
  <img width="640px"  alt="hero-wide-v1" src="https://github.com/user-attachments/assets/ca23dd6d-a676-4c6b-a33e-0a2687bff534" />
</div>
<div align=center>
  <a href="https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml"><img alt="Build Windows x64" src="https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml/badge.svg?branch=main" /></a>
</div>
<p align='center'>全能翻译 AGENT Harness · 一键 · 高质量 · 全格式</p>
<p align='center'>漫画 游戏 音视频 电子书 · PDF EPUB ASMR MANGA COMIC RPGGAME GALGAME</p>

## 🌍 README
- [ [中文](./README.md) | [English](./README_EN.md) | [日本語](./README_JA.md) | [한국어](./README_KO.md) | [Deutsch](./README_DE.md) | [Português](./README_PT.md) | [Tiếng Việt](./README_VI.md) ]

## 此分支新增了什么

**[horse5g/LinguaGacha](https://github.com/horse5g/LinguaGacha)** · [Windows x64](https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml) · [格式与限制（英文）](./README_EN.md#visual-novel-scene-files) · [桌面与命令行指南（英文）](./README_EN.md#visual-novel-tools)

此分支基于 [neavo/LinguaGacha](https://github.com/neavo/LinguaGacha)，增加了视觉小说翻译流程。选择支持的游戏目录，在工作台翻译提取出的对白，再生成替换封包，无需手动解包和重新打包。

| 引擎 | 游戏目录中的封包 | 独立脚本 |
| --- | --- | --- |
| CatSystem2 | KIF `.int` | `.cst` |
| Artemis | PF2 / PF6 / PF8 `.pfs`, `.pfs.001` | `.ast`, `.asb`, `.artemis.txt` |
| SiglusEngine | `Scene.pck` | — |
| KiriKiri / KAG / KiriKiri Z | `.xp3` | `.ks`, `.scn` |
| AdvHD / WillPlus | `.arc` | `.ws2` |

导入游戏目录时会检测 SiglusEngine 配置和密钥，识别 KAG SimpleCrypt，并尝试匹配支持的 XP3 过滤器。

**百宝箱 → 视觉小说工具** · `cli.exe vn --help`

- 可自动检测对话框、预览本地字体并扫描整个项目的文本溢出。[比较游戏版本、迁移译文并生成 Windows 增量补丁包](README_EN.md#game-updates-and-patch-bundles)。
- 翻译前可检查游戏兼容性。选择已保存的工程可检查人名和对白是否一致，还能使用 JSON 术语表核对译名，或检查所选字体是否缺字。
- 校对时可预览对白、查看上下文，并沿 KAG 的静态选项跳转到其他脚本。溢出提示默认关闭。游戏专用补丁可提供对话框参数，也可点击 **设置文本边界**，在游戏截图上框选对白区域并保存。
- 导出时会校验修改过的脚本，并可复用已验证的封包。每次可安装一个封包或还原备份。请用游戏副本测试。加密支持取决于游戏版本。

保留导出目录中的 `.linguagacha-patches`，旧版 KAG 工程请重新导入脚本以识别新增的选项。

**[Windows x64 · GitHub Actions](https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml)** — 选择对应提交的成功构建，下载 `LinguaGacha-Windows-x64` 构建产物，再解压其中的便携版 ZIP。

## 📢 概述 (上游项目)
- [LinguaGacha](https://github.com/neavo/LinguaGacha) (/ˈlɪŋɡwə ˈɡɑːtʃə/)，翻译特化的次世代 `AGENT Harness`
- `一键`
  - 生肉进，熟肉出
  - 无需人工介入，全自动多语言互译
- `高质量`
  - 无限制的自由输出
  - 不同内容细致调教，确保最佳翻译质量
  - 智能术语与审校，简单对话，让内容对齐你的喜好
- `全能选手`
  - 角色扮演，从任意时间点代入原作角色推进剧情
  - 所有内容都能翻，漫画、游戏、电子书、音视频，只有想不到，没有翻不了

> <img width="1600" alt="亮色" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/light.jpg" />

> <img width="1600" alt="暗色" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/dark.jpg" />

> [!IMPORTANT]
> - 发布使用 [LinguaGacha](https://github.com/neavo/LinguaGacha) 翻译的作品时，必须在显要位置提及 [LinguaGacha](https://github.com/neavo/LinguaGacha) …!
> - 作者保留所有权利，源码仅作展示用途，禁止一切形式的集成、修改、分发、转售或二次开发 …!

## ✨ 效果展示（全自动翻译，零人工介入）
<table>
  <tbody>
    <tr><td><details open><summary><b>🗯️ 漫画</b></summary><br><img width="1280" alt="图片" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/image.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎬 视频</b></summary><br><img width="1280" alt="视频" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/video.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎧 音频</b></summary><br><img width="1280" alt="音频" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/audio.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎮 游戏</b></summary><br><img width="1280" alt="游戏" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/game.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>📚 电子书</b></summary><br><img width="1280" alt="电子书" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/book.png" /></details></td></tr>
  </tbody>
</table>

> [!TIP]
> 理论上所有的文件格式、内容形式和游戏引擎都可以翻译，包括但是不限于以下列表：

- 字幕
  - `.srt` `.ass` `.ssa` `.vtt` `.lrc`
- 文档与电子书
  - `.md` `.txt` `.pdf` `.epub` `.xlsx`
- 漫画与图片
  - `日漫` `美漫` `黑白` `彩色` `横排` `竖排`
- 音频与视频
  - `ASMR` `动画` `影视剧` `动态漫画`
- 游戏引擎
  - `MTool` `Tyrano` `Godot` `RenPy` `WOLFRPG` `GALGAME` `RPGMAKER` `ACTION GAME MAKER`
  - `Unity` `Naninovel` `Kirikiri` `SRPG Studio` `RPG Developer Bakin` `RealLive` `Escude`
  - `Bruns` `YU-RIS` `Selene` `Artemis` `LiveMaker`

## 🛸 基本流程 (上游项目)
- 从 [发布页](https://github.com/neavo/LinguaGacha/releases) 下载应用
  - Windows:
    - 根据 CPU 类型下载 `*_Windows_x64.zip` 或 `*_Windows_arm64.zip`
    - 解压后双击 `app.exe` 启动
  - <details>
    <summary>macOS:</summary>
    - 根据 CPU 类型下载 `*_macOS_x64.dmg` 或 `*_macOS_arm64.dmg`
    - 拖拽到应用程序文件夹，先不要启动
    - 打开终端输入 `sudo xattr -rd com.apple.quarantine /Applications/LinguaGacha.app` 然后回车
    - 输入系统密码，关闭终端，可以正常运行了
    </details>
  - <details>
    <summary>Linux:</summary>
    - 根据 CPU 类型下载 `*_Linux_x64.AppImage` 或 `*_Linux_arm64.AppImage`
    - 添加执行权限 `chmod +x LinguaGacha*.AppImage`
    - 运行 `./LinguaGacha*.AppImage`
    </details>
- 获取一个可靠的 AI 大模型接口，比如 [ [DeepSeek](https://github.com/neavo/LinguaGacha/wiki/DeepSeek) ]
- 启动应用，将 `待翻译的文件或文件夹` 拖入 `AGENT` 输入框，按下回车！

## 📝 使用教程
- **入门**
  - [基础教程](https://github.com/neavo/LinguaGacha/wiki/BasicTutorial)　`👈 手把手教学，有手就行，新手必看`
  - [模型管理](https://github.com/neavo/LinguaGacha/wiki/ModelManagement)　　[DeepSeek](https://github.com/neavo/LinguaGacha/wiki/DeepSeek)　　[文件格式支持](https://github.com/neavo/LinguaGacha/wiki/SupportedFileFormat)
- **功能**
  - [AGENT](https://github.com/neavo/LinguaGacha/wiki/Agent)　　[校对](https://github.com/neavo/LinguaGacha/wiki/Proofreading)　　[术语表](https://github.com/neavo/LinguaGacha/wiki/Glossary)　　[文本保护](https://github.com/neavo/LinguaGacha/wiki/TextPreserve)　　[文本替换](https://github.com/neavo/LinguaGacha/wiki/Replacement)
  - [自定义提示词](https://github.com/neavo/LinguaGacha/wiki/CustomPrompt)　　[功能设置](https://github.com/neavo/LinguaGacha/wiki/Settings)　　[MTool 优化器](https://github.com/neavo/LinguaGacha/wiki/MToolOptimizer)　　[命令行模式](https://github.com/neavo/LinguaGacha/wiki/CLIMode)　　[高级设置](https://github.com/neavo/LinguaGacha/wiki/AdvancedFeatures)
- **最佳实践**
  - [高质量翻译 音视频 的最佳实践](https://github.com/neavo/LinguaGacha/wiki/Media)
  - [高质量翻译 漫画和图片 的最佳实践](https://github.com/neavo/LinguaGacha/wiki/Image)
  - [高质量翻译 Godot 引擎游戏的最佳实践](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForGodot)
  - [高质量翻译 RenPy 引擎游戏的最佳实践](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForRenPy)
  - [高质量翻译 Tyrano 引擎游戏的最佳实践](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForTyrano)
  - [高质量翻译 WOLFRPG 引擎游戏的最佳实践](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForWOLFRPG)
  - [高质量翻译 RPGMAKER 引擎游戏的最佳实践](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForRPGMaker)
- 你可以在 [Wiki](https://github.com/neavo/LinguaGacha/wiki) 找到各项功能的更详细介绍

## 📅 近期更新 (上游项目)
- 20261213 v0.149.0
  - 新增 `GALGAME` 类格式技能
    - `Bruns` [#1218](https://github.com/neavo/LinguaGacha/issues/1218) `YU-RIS` [#1215](https://github.com/neavo/LinguaGacha/issues/1215)
    - `Selene` [#1219](https://github.com/neavo/LinguaGacha/issues/1219) `Artemis` [#1221](https://github.com/neavo/LinguaGacha/issues/1221)
  - 显著加强音频翻译时间轴的准确性 [#1214](https://github.com/neavo/LinguaGacha/issues/1214)
  - 修复与改进 [#1216](https://github.com/neavo/LinguaGacha/issues/1216) [#1220](https://github.com/neavo/LinguaGacha/issues/1220)

## ❓ 常见问题
- 可以不使用 `AGENT` 翻译吗\
  文本、字幕等内置格式可在 `工作台` 直接批量翻译，也可使用命令行 👉 [查看步骤](https://github.com/neavo/LinguaGacha/wiki/FAQ#-可以不使用-agent-翻译吗)

- 游戏或文件更新后，能保留已有译文吗\
  在原工程中使用 `AGENT` 的 `更新文件`，保留已完成的译文，再补译新增或变动的内容 👉 [查看步骤](https://github.com/neavo/LinguaGacha/wiki/FAQ#-游戏或文件更新后能保留已有译文吗)

## 😥 问题反馈
- 运行时的日志保存在应用根目录下的 `log` 等文件夹
- 反馈问题的时候请附上这些日志文件
- 你也可以来群组讨论与反馈
  - QQ - 41763231⑥
  - Discord - https://discord.gg/pyMRBGse75
