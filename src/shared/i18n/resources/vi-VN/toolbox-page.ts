import { zh_cn_toolbox_page } from "../zh-CN/toolbox-page";
import type { LocaleMessageSchema } from "../../types";

export const vi_vn_toolbox_page = {
  title: "Hộp công cụ",
  vn: {
    choice: "Lựa chọn",
    system: "Hệ thống",
    speaker: "Người nói",
    other: "Khác",
    dialogue: "Hội thoại",
    unnamed: "Không tên",
    ambiguous: "Nhiều bộ lọc phù hợp",
    key: "Kiểm tra khóa hoặc bộ lọc",
    damaged: "Kịch bản hỏng hoặc không hỗ trợ",
    missing_codec: "Thiếu tệp hoặc codec",
    profile: "Cấu hình",
    key_present: "Đã tìm thấy khóa",

    patches: "Bản vá",
    game: "Tệp game",
    patch: "Bản vá đã tạo",
    install: "Cài bản vá",
    restore: "Khôi phục bản gốc",
    backup: "Bản sao lưu",
    installed: "Đã cài bản vá",
    restored: "Đã khôi phục",
    patch_hint:
      "Đóng game và chọn tệp trong thư mục game. Để cài đặt, hãy chọn thêm bản vá tương ứng trong thư mục xuất ban đầu.",
    replace: "Sao lưu và thay thế tệp game này?",
    revert: "Thay bản vá bằng bản sao lưu đã xác minh?",

    review: "Rà soát bản dịch",
    project: "Dự án (.lg)",
    font: "Phông chữ (.ttf hoặc .otf, tùy chọn)",
    terms: "Thuật ngữ (.json, tùy chọn)",
    run_review: "Kiểm tra bản dịch",
    processed: "Dòng đã dịch",
    conflicts: "Bản dịch không nhất quán",
    terminology: "Thuật ngữ sai",
    missing: "Ký tự bị thiếu",
    more: "Xem thêm",

    title: "Công cụ visual novel",
    description: "Kiểm tra game, bản dịch và quản lý bản vá",
    inspect: "Tương thích",
    folder: "Thư mục game",
    choose: "Duyệt",
    scan: "Kiểm tra game",
    copy: "Sao chép JSON",
    rows: "Dòng",
    skipped: "Kịch bản bỏ qua",
    fonts: "Phông chữ",
    empty: "Không tìm thấy kịch bản hoặc phông chữ được hỗ trợ",
    readable: "Đọc được",
    failed: "Lỗi",
    unsupported: "Không hỗ trợ",
    no_dialogue: "Không có lời thoại",
  },
  entries: {
    game_font: {
      description: "Godot · RenPy · Tyrano · WOLFRPG · RPGMAKER MV/MZ",
    },
    translation_transfer: {
      description:
        "Chuyển bản dịch đã hoàn thành sang dự án khác, thường dùng khi truyện hoặc game cập nhật nội dung",
    },
  },
} satisfies LocaleMessageSchema<typeof zh_cn_toolbox_page>;
