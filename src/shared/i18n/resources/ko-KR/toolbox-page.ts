import { zh_cn_toolbox_page } from "../zh-CN/toolbox-page";
import type { LocaleMessageSchema } from "../../types";

export const ko_kr_toolbox_page = {
  title: "보물상자",
  vn: {
    choice: "선택지",
    system: "시스템",
    speaker: "화자",
    other: "기타",
    dialogue: "대사",
    unnamed: "이름 없음",
    ambiguous: "여러 필터가 일치함",
    key: "키 또는 필터 확인",
    damaged: "지원하지 않거나 손상된 스크립트",
    missing_codec: "파일 또는 코덱 없음",
    profile: "프로필",
    key_present: "키 감지됨",

    patches: "패치",
    game: "게임 아카이브",
    patch: "생성한 패치",
    install: "패치 설치",
    restore: "원본 복원",
    backup: "백업",
    installed: "패치 설치 완료",
    restored: "원본 복원 완료",
    patch_hint:
      "게임을 종료하고 게임 폴더의 아카이브를 선택하세요. 설치 시 원래 내보낸 폴더에서 해당 패치도 선택하세요.",
    replace: "게임 아카이브를 백업하고 교체할까요?",
    revert: "검증된 백업으로 복원할까요?",

    review: "번역 검토",
    project: "프로젝트 (.lg)",
    font: "글꼴 (.ttf 또는 .otf, 선택)",
    terms: "용어 (.json, 선택)",
    run_review: "번역 검사",
    processed: "번역한 행",
    conflicts: "일관되지 않은 번역",
    terminology: "용어 불일치",
    missing: "누락된 글리프",
    more: "더 보기",

    title: "비주얼 노벨 도구",
    description: "게임과 번역을 검사하고 패치를 관리합니다",
    inspect: "호환성",
    folder: "게임 폴더",
    choose: "찾아보기",
    scan: "게임 검사",
    copy: "JSON 복사",
    rows: "행",
    skipped: "건너뛴 스크립트",
    fonts: "글꼴",
    empty: "지원되는 스크립트나 글꼴이 없습니다",
    readable: "읽기 가능",
    failed: "실패",
    unsupported: "지원 안 됨",
    no_dialogue: "대사 없음",
  },
  entries: {
    game_font: {
      description: "Godot · RenPy · Tyrano · WOLFRPG · RPGMAKER MV/MZ",
    },
    translation_transfer: {
      description:
        "완료된 번역문을 다른 프로젝트로 옮깁니다. 소설이나 게임 등 콘텐츠 업데이트에 주로 사용됩니다",
    },
  },
} satisfies LocaleMessageSchema<typeof zh_cn_toolbox_page>;
