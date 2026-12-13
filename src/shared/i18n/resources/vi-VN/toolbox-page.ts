import { zh_cn_toolbox_page } from "../zh-CN/toolbox-page";
import type { LocaleMessageSchema } from "../../types";

export const vi_vn_toolbox_page = {
  title: "Hộp công cụ",
  vn: {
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
