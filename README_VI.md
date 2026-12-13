<div align=center>
  <img width="640px"  alt="hero-wide-v1" src="https://github.com/user-attachments/assets/ca23dd6d-a676-4c6b-a33e-0a2687bff534" />
</div>
<div align=center>
  <a href="https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml"><img alt="Build Windows x64" src="https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml/badge.svg?branch=main" /></a>
</div>
<p align='center'>AGENT Harness Dịch Thuật Toàn Năng · Một Bấm · Chất Lượng Cao · Mọi Định Dạng</p>
<p align='center'>Truyện Tranh Game Âm Thanh &amp; Video Sách Điện Tử · PDF EPUB ASMR MANGA COMIC RPGGAME GALGAME</p>

## 🌍 README
- [ [中文](./README.md) | [English](./README_EN.md) | [日本語](./README_JA.md) | [한국어](./README_KO.md) | [Deutsch](./README_DE.md) | [Português](./README_PT.md) | [Tiếng Việt](./README_VI.md) ]

## Các tính năng bổ sung của bản fork

**[horse5g/LinguaGacha](https://github.com/horse5g/LinguaGacha)** · [Windows x64](https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml) · [Định dạng và giới hạn (tiếng Anh)](./README_EN.md#visual-novel-scene-files) · [Hướng dẫn giao diện và CLI (tiếng Anh)](./README_EN.md#visual-novel-tools)

Bản fork này của [neavo/LinguaGacha](https://github.com/neavo/LinguaGacha) bổ sung quy trình dịch visual novel. Chọn thư mục game được hỗ trợ, dịch lời thoại đã trích xuất trong Bàn làm việc rồi tạo gói thay thế. Ứng dụng tự giải nén và đóng gói lại kịch bản.

| Engine | Gói trong thư mục game | Kịch bản rời |
| --- | --- | --- |
| CatSystem2 | KIF `.int` | `.cst` |
| Artemis | PF2 / PF6 / PF8 `.pfs`, `.pfs.001` | `.ast`, `.asb`, `.artemis.txt` |
| SiglusEngine | `Scene.pck` | — |
| KiriKiri / KAG / KiriKiri Z | `.xp3` | `.ks`, `.scn` |
| AdvHD / WillPlus | `.arc` | `.ws2` |

Khi nhập thư mục, ứng dụng tìm cấu hình và khóa SiglusEngine, nhận diện KAG SimpleCrypt và thử các bộ lọc XP3 được hỗ trợ.

**Hộp công cụ → Công cụ visual novel** · `cli.exe vn --help`

- Tìm khung thoại, xem thử phông chữ và kiểm tra tràn chữ toàn dự án. [So sánh phiên bản, chuyển bản dịch và tạo gói bản vá gia tăng cho Windows](README_EN.md#game-updates-and-patch-bundles).
- Kiểm tra khả năng tương thích trước khi dịch. Với dự án đã lưu, bạn có thể tìm tên và lời thoại dịch thiếu nhất quán, đối chiếu với từ điển JSON và kiểm tra ký tự còn thiếu trong phông chữ đã chọn.
- Xem trước lời thoại theo ngữ cảnh và theo các liên kết tĩnh của KAG sang kịch bản khác. Cảnh báo tràn chữ mặc định tắt. Bản vá riêng cho game có thể cung cấp thông số khung thoại. Bạn cũng có thể chọn **Đặt vùng văn bản** để khoanh vùng lời thoại trên ảnh chụp màn hình.
- Khi xuất, ứng dụng kiểm tra các kịch bản đã sửa và có thể dùng lại các gói đã xác minh. Bạn có thể cài từng gói hoặc khôi phục bản sao lưu. Hãy thử trên bản sao của game vì khả năng xử lý mã hóa tùy thuộc vào phiên bản.

Giữ `.linguagacha-patches` trong thư mục xuất. Nhập lại kịch bản KAG cũ để nhận diện các lựa chọn mới.

**[Windows x64 · GitHub Actions](https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml)** — Chọn lần dựng thành công của commit mong muốn, tải tệp `LinguaGacha-Windows-x64` trong mục Artifacts rồi giải nén tệp ZIP di động bên trong.

## 📢 Tổng quan (Dự án gốc)
- [LinguaGacha](https://github.com/neavo/LinguaGacha) (/ˈlɪŋɡwə ˈɡɑːtʃə/), `AGENT Harness` thế hệ mới chuyên biệt cho dịch thuật
- `Một bấm`
  - Đưa bản gốc vào, nhận ngay bản dịch
  - Tự động dịch qua lại giữa nhiều ngôn ngữ mà không cần can thiệp thủ công
- `Chất lượng cao`
  - Xuất bản tự do, không giới hạn
  - Tinh chỉnh riêng cho từng loại nội dung để đạt chất lượng dịch tốt nhất
  - Quản lý thuật ngữ và rà soát thông minh, chỉ cần trò chuyện đơn giản để điều chỉnh bản dịch đúng ý bạn
- `Toàn năng`
  - Nhập vai, hóa thân thành nhân vật nguyên tác ở bất kỳ thời điểm nào để tiếp nối cốt truyện
  - Nội dung nào cũng dịch được — truyện tranh, game, sách điện tử, âm thanh & video — chỉ có điều bạn chưa nghĩ tới, không có gì không dịch được

> <img width="1600" alt="Chủ đề sáng" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/light.jpg" />

> <img width="1600" alt="Chủ đề tối" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/dark.jpg" />

> [!IMPORTANT]
> - Khi đăng tải tác phẩm được dịch bằng [LinguaGacha](https://github.com/neavo/LinguaGacha), bạn phải ghi nhận [LinguaGacha](https://github.com/neavo/LinguaGacha) ở vị trí nổi bật!
> - Tác giả bảo lưu mọi quyền. Mã nguồn chỉ được cung cấp để tham khảo. Nghiêm cấm mọi hình thức tích hợp, chỉnh sửa, phân phối, bán lại hoặc phát triển phái sinh!

## ✨ Minh họa (Dịch hoàn toàn tự động, không cần can thiệp thủ công)
<table>
  <tbody>
    <tr><td><details open><summary><b>🗯️ Truyện tranh</b></summary><br><img width="1280" alt="Hình ảnh" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/image.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎬 Video</b></summary><br><img width="1280" alt="Video" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/video.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎧 Âm thanh</b></summary><br><img width="1280" alt="Âm thanh" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/audio.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎮 Game</b></summary><br><img width="1280" alt="Game" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/game.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>📚 Sách điện tử</b></summary><br><img width="1280" alt="Sách điện tử" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/book.png" /></details></td></tr>
  </tbody>
</table>

> [!TIP]
> Về lý thuyết, mọi định dạng tệp, loại nội dung và engine game đều có thể dịch được, bao gồm nhưng không giới hạn ở danh sách sau:

- Phụ đề
  - `.srt` `.ass` `.ssa` `.vtt` `.lrc`
- Tài liệu & Sách điện tử
  - `.md` `.txt` `.pdf` `.epub` `.xlsx`
- Truyện tranh & Hình ảnh
  - `Manga` `Truyện tranh Âu Mỹ` `Đen trắng` `Màu` `Chữ ngang` `Chữ dọc`
- Âm thanh & Video
  - `ASMR` `Anime` `Phim ảnh` `Truyện tranh động`
- Engine game
  - `MTool` `Tyrano` `Godot` `RenPy` `WOLFRPG` `GALGAME` `RPGMAKER` `ACTION GAME MAKER`
  - `Unity` `Naninovel` `Kirikiri` `SRPG Studio` `RPG Developer Bakin` `RealLive` `Escude`
  - `Bruns` `YU-RIS` `Selene` `Artemis` `LiveMaker`

## 🛸 Quy trình cơ bản (Dự án gốc)
- Tải ứng dụng từ [trang Releases](https://github.com/neavo/LinguaGacha/releases)
  - Windows:
    - Tải `*_Windows_x64.zip` hoặc `*_Windows_arm64.zip` tùy theo loại CPU của bạn
    - Giải nén và nhấp đúp vào `app.exe` để khởi chạy
  - <details>
    <summary>macOS:</summary>
    - Tải `*_macOS_x64.dmg` hoặc `*_macOS_arm64.dmg` tùy theo loại CPU của bạn
    - Kéo ứng dụng vào thư mục Applications, khoan hãy mở
    - Mở Terminal, nhập `sudo xattr -rd com.apple.quarantine /Applications/LinguaGacha.app` rồi nhấn Enter
    - Nhập mật khẩu hệ thống, đóng Terminal, sau đó bạn có thể mở bình thường
    </details>
  - <details>
    <summary>Linux:</summary>
    - Tải `*_Linux_x64.AppImage` hoặc `*_Linux_arm64.AppImage` tùy theo loại CPU của bạn
    - Cấp quyền thực thi bằng `chmod +x LinguaGacha*.AppImage`
    - Chạy `./LinguaGacha*.AppImage`
    </details>
- Chuẩn bị một API mô hình AI đáng tin cậy, ví dụ như [ [DeepSeek](https://github.com/neavo/LinguaGacha/wiki/DeepSeekEN) ]
- Mở ứng dụng, kéo `tệp hoặc thư mục cần dịch` vào ô nhập của `AGENT` rồi nhấn Enter!

## 📝 Hướng dẫn sử dụng
- **Bắt đầu**
  - [Hướng dẫn cơ bản](https://github.com/neavo/LinguaGacha/wiki/BasicTutorialEN)　`👈 Hướng dẫn từng bước, người mới nên đọc`
  - [Quản lý mô hình](https://github.com/neavo/LinguaGacha/wiki/ModelManagementEN)　　[DeepSeek](https://github.com/neavo/LinguaGacha/wiki/DeepSeekEN)　　[Định dạng tệp được hỗ trợ](https://github.com/neavo/LinguaGacha/wiki/SupportedFileFormatEN)
- **Tính năng**
  - [AGENT](https://github.com/neavo/LinguaGacha/wiki/AgentEN)　　[Hiệu đính](https://github.com/neavo/LinguaGacha/wiki/ProofreadingEN)　　[Thuật ngữ](https://github.com/neavo/LinguaGacha/wiki/GlossaryEN)　　[Bảo vệ văn bản](https://github.com/neavo/LinguaGacha/wiki/TextPreserveEN)　　[Thay thế văn bản](https://github.com/neavo/LinguaGacha/wiki/ReplacementEN)
  - [Prompt tùy chỉnh](https://github.com/neavo/LinguaGacha/wiki/CustomPromptEN)　　[Cài đặt chức năng](https://github.com/neavo/LinguaGacha/wiki/SettingsEN)　　[Tối ưu MTool](https://github.com/neavo/LinguaGacha/wiki/MToolOptimizerEN)　　[Chế độ CLI](https://github.com/neavo/LinguaGacha/wiki/CLIModeEN)　　[Tính năng nâng cao](https://github.com/neavo/LinguaGacha/wiki/AdvancedFeaturesEN)
- **Thực hành tốt nhất**
  - [Thực hành tốt nhất để dịch Âm thanh & Video chất lượng cao](https://github.com/neavo/LinguaGacha/wiki/MediaEN)
  - [Thực hành tốt nhất để dịch Truyện tranh & Hình ảnh chất lượng cao](https://github.com/neavo/LinguaGacha/wiki/ImageEN)
  - [Thực hành tốt nhất để dịch game Godot Engine](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForGodotEN)
  - [Thực hành tốt nhất để dịch game RenPy Engine](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForRenPyEN)
  - [Thực hành tốt nhất để dịch game Tyrano Engine](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForTyranoEN)
  - [Thực hành tốt nhất để dịch game WOLFRPG Engine](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForWOLFRPGEN)
  - [Thực hành tốt nhất để dịch game RPGMAKER Engine](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForRPGMakerEN)
- Bạn có thể xem thêm chi tiết từng tính năng trên [Wiki](https://github.com/neavo/LinguaGacha/wiki)

## 📅 Cập nhật gần đây (Dự án gốc)
- 20261213 v0.149.0
  - Thêm kỹ năng định dạng cho các engine `GALGAME`
    - `Bruns` [#1218](https://github.com/neavo/LinguaGacha/issues/1218) `YU-RIS` [#1215](https://github.com/neavo/LinguaGacha/issues/1215)
    - `Selene` [#1219](https://github.com/neavo/LinguaGacha/issues/1219) `Artemis` [#1221](https://github.com/neavo/LinguaGacha/issues/1221)
  - Cải thiện đáng kể độ chính xác của các mốc thời gian khi dịch âm thanh [#1214](https://github.com/neavo/LinguaGacha/issues/1214)
  - Sửa lỗi và cải tiến [#1216](https://github.com/neavo/LinguaGacha/issues/1216) [#1220](https://github.com/neavo/LinguaGacha/issues/1220)

## ❓ Câu hỏi thường gặp
- Có thể dịch mà không dùng `AGENT` không\
  Với các định dạng có sẵn như tệp văn bản và phụ đề, bạn có thể dịch hàng loạt trực tiếp trong `Bàn làm việc` hoặc dùng dòng lệnh. [Xem các bước](https://github.com/neavo/LinguaGacha/wiki/FAQEN#-can-i-translate-without-agent)

- Có thể giữ lại bản dịch đã có sau khi game hoặc tệp cập nhật không\
  Trong dự án cũ, hãy dùng `Cập nhật tệp` trong `AGENT` để giữ lại các bản dịch đã hoàn thành, rồi dịch phần nội dung mới hoặc thay đổi. [Xem các bước](https://github.com/neavo/LinguaGacha/wiki/FAQEN#-can-i-keep-existing-translations-after-a-game-or-file-update)

## 😥 Hỗ trợ & Phản hồi
- Nhật ký khi chạy được lưu trong thư mục `log`
- Vui lòng đính kèm tệp nhật ký liên quan khi báo lỗi
- Bạn cũng có thể tham gia cộng đồng để thảo luận và góp ý:
  - Discord - https://discord.gg/pyMRBGse75
