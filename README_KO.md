<div align=center>
  <img width="640px"  alt="hero-wide-v1" src="https://github.com/user-attachments/assets/ca23dd6d-a676-4c6b-a33e-0a2687bff534" />
</div>
<div align=center>
  <a href="https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml"><img alt="Build Windows x64" src="https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml/badge.svg?branch=main" /></a>
</div>
<p align='center'>올인원 번역 AGENT Harness · 원클릭 · 고품질 · 전 형식</p>
<p align='center'>만화 게임 오디오·동영상 전자책 · PDF EPUB ASMR MANGA COMIC RPGGAME GALGAME</p>

## 🌍 README
- [ [中文](./README.md) | [English](./README_EN.md) | [日本語](./README_JA.md) | [한국어](./README_KO.md) | [Deutsch](./README_DE.md) | [Português](./README_PT.md) | [Tiếng Việt](./README_VI.md) ]

## 이 포크에서 추가한 기능

**[horse5g/LinguaGacha](https://github.com/horse5g/LinguaGacha)** · [Windows x64](https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml) · [지원 형식 및 제한 사항(영어)](./README_EN.md#visual-novel-scene-files) · [데스크톱 및 CLI 안내(영어)](./README_EN.md#visual-novel-tools)

[neavo/LinguaGacha](https://github.com/neavo/LinguaGacha)에 비주얼 노벨 번역 기능을 추가했습니다. 지원되는 게임 폴더를 선택하고 작업대에서 추출된 대사를 번역한 뒤 교체용 아카이브를 생성하세요. 스크립트 추출과 재압축은 자동으로 처리됩니다.

| 엔진 | 게임 폴더의 아카이브 | 개별 스크립트 |
| --- | --- | --- |
| CatSystem2 | KIF `.int` | `.cst` |
| Artemis | PF2 / PF6 / PF8 `.pfs`, `.pfs.001` | `.ast`, `.asb`, `.artemis.txt` |
| SiglusEngine | `Scene.pck` | — |
| KiriKiri / KAG / KiriKiri Z | `.xp3` | `.ks`, `.scn` |
| AdvHD / WillPlus | `.arc` | `.ws2` |

폴더를 가져올 때 SiglusEngine 프로필과 키를 찾고 KAG SimpleCrypt를 감지하며 지원하는 XP3 필터를 확인합니다.

**보물상자 → 비주얼 노벨 도구** · `cli.exe vn --help`

- 대화창을 감지하고 게임 글꼴로 미리 보며 프로젝트 전체의 넘침을 확인할 수 있습니다. [버전 비교, 번역 이전 및 Windows 증분 패치 생성](README_EN.md#game-updates-and-patch-bundles).
- 번역 전에 게임 호환성을 확인하세요. 저장된 프로젝트에서 인명과 대사의 번역 일관성을 확인하고 JSON 용어집과 대조하거나 선택한 글꼴에서 누락된 문자를 찾을 수 있습니다.
- 교정 화면에서 대사와 문맥을 미리 보고 KAG의 고정 링크를 따라 다른 스크립트로 이동할 수 있습니다. 넘침 경고는 기본적으로 꺼져 있습니다. 게임 전용 패치에 대화 상자 설정이 있거나 **텍스트 영역 설정**에서 스크린샷에 대사 영역을 표시하고 저장하면 켜집니다.
- 내보낼 때 수정된 스크립트를 검증하고 검증된 아카이브를 재사용할 수 있습니다. 아카이브별로 설치하거나 백업을 복원하세요. 암호화 지원은 게임 버전에 따라 다르므로 게임 복사본에서 테스트하세요.

내보낸 폴더의 `.linguagacha-patches`를 보관하세요. 이전 KAG 프로젝트는 선택지를 인식하도록 스크립트를 다시 가져오세요.

**[Windows x64 · GitHub Actions](https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml)** — 원하는 커밋의 성공한 빌드에서 `LinguaGacha-Windows-x64` 아티팩트를 다운로드하고 안에 있는 포터블 ZIP 파일을 압축 해제하세요.

## 📢 개요 (원본 프로젝트)
- [LinguaGacha](https://github.com/neavo/LinguaGacha) (/ˈlɪŋɡwə ˈɡɑːtʃə/), 번역에 특화된 차세대 `AGENT Harness`
- `원클릭`
  - 원문을 넣으면 번역문이 나옵니다
  - 사람의 개입 없이 여러 언어 간 번역을 자동으로 처리
- `고품질`
  - 제한 없이 자유롭게 출력
  - 콘텐츠 유형별로 세밀하게 조정해 최상의 번역 품질 제공
  - 스마트 용어 관리와 검수로 간단한 대화만으로도 번역을 취향에 맞게 조정
- `올인원`
  - 역할극 지원, 원하는 시점부터 원작 캐릭터에 몰입해 이야기를 이어 나갈 수 있음
  - 만화, 게임, 전자책, 오디오·동영상까지 모든 콘텐츠 번역 가능 — 상상할 수 있다면 무엇이든 번역

> <img width="1600" alt="라이트 테마" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/light.jpg" />

> <img width="1600" alt="다크 테마" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/dark.jpg" />

> [!IMPORTANT]
> - [LinguaGacha](https://github.com/neavo/LinguaGacha)로 번역한 작품을 공개할 때는 눈에 잘 띄는 곳에 [LinguaGacha](https://github.com/neavo/LinguaGacha)를 반드시 명시해야 합니다!
> - 저자는 모든 권리를 보유합니다. 소스 코드는 열람용으로만 제공되며, 어떠한 형태의 통합, 수정, 배포, 재판매 또는 2차 개발도 금지됩니다!

## ✨ 번역 결과 미리보기(사람의 개입 없는 전자동 번역)
<table>
  <tbody>
    <tr><td><details open><summary><b>🗯️ 만화</b></summary><br><img width="1280" alt="이미지" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/image.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎬 동영상</b></summary><br><img width="1280" alt="동영상" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/video.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎧 오디오</b></summary><br><img width="1280" alt="오디오" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/audio.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎮 게임</b></summary><br><img width="1280" alt="게임" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/game.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>📚 전자책</b></summary><br><img width="1280" alt="전자책" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/book.png" /></details></td></tr>
  </tbody>
</table>

> [!TIP]
> 이론상 모든 파일 형식, 콘텐츠 형태 및 게임 엔진을 번역할 수 있으며, 아래 목록을 포함하되 이에 국한되지 않습니다:

- 자막
  - `.srt` `.ass` `.ssa` `.vtt` `.lrc`
- 문서 및 전자책
  - `.md` `.txt` `.pdf` `.epub` `.xlsx`
- 만화 및 이미지
  - `일본 만화` `미국 만화` `흑백` `컬러` `가로쓰기` `세로쓰기`
- 오디오 및 동영상
  - `ASMR` `애니메이션` `영화 및 드라마` `모션 코믹스`
- 게임 엔진
  - `MTool` `Tyrano` `Godot` `RenPy` `WOLFRPG` `GALGAME` `RPGMAKER` `ACTION GAME MAKER`
  - `Unity` `Naninovel` `Kirikiri` `SRPG Studio` `RPG Developer Bakin` `RealLive` `Escude`
  - `Bruns` `YU-RIS` `Selene` `Artemis` `LiveMaker`

## 🛸 기본 사용 흐름 (원본 프로젝트)
- [릴리스 페이지](https://github.com/neavo/LinguaGacha/releases)에서 앱을 다운로드합니다
  - Windows:
    - CPU 종류에 맞게 `*_Windows_x64.zip` 또는 `*_Windows_arm64.zip`을 다운로드합니다
    - 압축을 풀고 `app.exe`를 더블 클릭하여 실행합니다
  - <details>
    <summary>macOS:</summary>
    - CPU 종류에 맞게 `*_macOS_x64.dmg` 또는 `*_macOS_arm64.dmg`를 다운로드합니다
    - 응용 프로그램 폴더로 드래그한 뒤, 아직 실행하지 않습니다
    - 터미널을 열고 `sudo xattr -rd com.apple.quarantine /Applications/LinguaGacha.app`을 입력한 다음 Enter를 누릅니다
    - 시스템 암호를 입력하고 터미널을 닫으면 정상적으로 실행할 수 있습니다
    </details>
  - <details>
    <summary>Linux:</summary>
    - CPU 종류에 맞게 `*_Linux_x64.AppImage` 또는 `*_Linux_arm64.AppImage`를 다운로드합니다
    - `chmod +x LinguaGacha*.AppImage`로 실행 권한을 부여합니다
    - `./LinguaGacha*.AppImage`를 실행합니다
    </details>
- [ [DeepSeek](https://github.com/neavo/LinguaGacha/wiki/DeepSeek) ]과 같은 신뢰할 수 있는 AI 모델 API를 준비합니다
- 앱을 실행한 뒤 `번역할 파일이나 폴더`를 `AGENT` 입력창으로 드래그하고 Enter를 누르세요!

## 📝 사용 안내
- **입문**
  - [기초 튜토리얼](https://github.com/neavo/LinguaGacha/wiki/BasicTutorial)　`👈 누구나 따라 할 수 있는 단계별 안내, 초보자 필독`
  - [모델 관리](https://github.com/neavo/LinguaGacha/wiki/ModelManagement)　　[DeepSeek](https://github.com/neavo/LinguaGacha/wiki/DeepSeek)　　[지원 파일 형식](https://github.com/neavo/LinguaGacha/wiki/SupportedFileFormat)
- **기능**
  - [AGENT](https://github.com/neavo/LinguaGacha/wiki/Agent)　　[교정](https://github.com/neavo/LinguaGacha/wiki/Proofreading)　　[용어집](https://github.com/neavo/LinguaGacha/wiki/Glossary)　　[텍스트 보호](https://github.com/neavo/LinguaGacha/wiki/TextPreserve)　　[텍스트 치환](https://github.com/neavo/LinguaGacha/wiki/Replacement)
  - [사용자 정의 프롬프트](https://github.com/neavo/LinguaGacha/wiki/CustomPrompt)　　[기능 설정](https://github.com/neavo/LinguaGacha/wiki/Settings)　　[MTool 최적화 도구](https://github.com/neavo/LinguaGacha/wiki/MToolOptimizer)　　[명령줄 모드](https://github.com/neavo/LinguaGacha/wiki/CLIMode)　　[고급 기능](https://github.com/neavo/LinguaGacha/wiki/AdvancedFeatures)
- **모범 사례**
  - [오디오·동영상 고품질 번역 가이드](https://github.com/neavo/LinguaGacha/wiki/Media)
  - [만화·이미지 고품질 번역 가이드](https://github.com/neavo/LinguaGacha/wiki/Image)
  - [Godot 엔진 게임 고품질 번역 가이드](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForGodot)
  - [RenPy 엔진 게임 고품질 번역 가이드](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForRenPy)
  - [Tyrano 엔진 게임 고품질 번역 가이드](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForTyrano)
  - [WOLFRPG 엔진 게임 고품질 번역 가이드](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForWOLFRPG)
  - [RPGMAKER 엔진 게임 고품질 번역 가이드](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForRPGMaker)
- 각 기능에 대한 더 자세한 설명은 [Wiki](https://github.com/neavo/LinguaGacha/wiki)에서 확인할 수 있습니다

## 📅 최근 업데이트 (원본 프로젝트)
- 20261213 v0.149.0
  - `GALGAME` 형식 스킬 추가
    - `Bruns` [#1218](https://github.com/neavo/LinguaGacha/issues/1218) `YU-RIS` [#1215](https://github.com/neavo/LinguaGacha/issues/1215)
    - `Selene` [#1219](https://github.com/neavo/LinguaGacha/issues/1219) `Artemis` [#1221](https://github.com/neavo/LinguaGacha/issues/1221)
  - 오디오 번역 타임라인의 정확도를 대폭 개선 [#1214](https://github.com/neavo/LinguaGacha/issues/1214)
  - 수정 및 개선 [#1216](https://github.com/neavo/LinguaGacha/issues/1216) [#1220](https://github.com/neavo/LinguaGacha/issues/1220)

## ❓ 자주 묻는 질문
- `AGENT` 없이 번역할 수 있나요\
  텍스트 파일과 자막 같은 기본 지원 형식은 `워크벤치`에서 일괄 번역하거나 명령줄로 번역할 수 있습니다. [절차 보기](https://github.com/neavo/LinguaGacha/wiki/FAQ#-可以不使用-agent-翻译吗)

- 게임이나 파일을 업데이트한 뒤에도 기존 번역을 유지할 수 있나요\
  기존 프로젝트에서 `AGENT`의 `파일 업데이트`를 사용해 완료된 번역을 유지하고, 추가되거나 변경된 내용만 번역하세요. [절차 보기](https://github.com/neavo/LinguaGacha/wiki/FAQ#-游戏或文件更新后能保留已有译文吗)

## 😥 문제 제보
- 실행 로그는 앱 루트 디렉터리의 `log` 등의 폴더에 저장됩니다
- 문제를 제보할 때 해당 로그 파일을 첨부해 주세요
- 그룹에 참여하여 토론하거나 의견을 남길 수도 있습니다
  - QQ - 41763231⑥
  - Discord - https://discord.gg/pyMRBGse75
