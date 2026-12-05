# Nabee — Tiến Độ Thi Công Giai Đoạn 1 (S01 – S21)

- [x] **S01**: `tools/check_layers.mjs`, `tests/check_layers.test.js`, `package.json`
- [x] **S02**: `.github/workflows/ci.yml`, `tools/build_site.sh`
- [x] **S03**: `js/core/bus.js`, `tests/bus.test.js`
- [x] **S04**: `js/core/registry.js`, `tests/registry.test.js`
- [x] **S05**: `js/core/kernel.js`, `tests/kernel.test.js`
- [x] **S06**: `js/core/rng.js`, `tests/rng.test.js`
- [x] **S07**: `js/core/clock.js`, `tests/clock.test.js`
- [x] **S08**: `schemas/pack.schema.json`, `schemas/items.schema.json`, `content/core/items/hsk1_p01.json`
- [x] **S09**: `tools/validate.py`, `tests_py/test_validate.py`
- [x] **S10**: `tools/build_index.py`, `tests_py/test_build_index.py`
- [x] **S11**: `js/data/loader.js`, `tests/loader.test.js`
- [x] **S12**: `js/data/conditions.js`, `tests/conditions.test.js`
- [x] **S13**: `content/core/config.json`, `js/domain/srs.js`, `tests/srs.test.js`
- [x] **S14**: `js/domain/digestion.js`, `tests/digestion.test.js`
- [x] **S15**: `js/domain/rewards.js`, `tests/rewards.test.js`
- [x] **S16**: `js/domain/questions/distractors.js`, `meaning_choice.js`, `picker.js`
- [x] **S17**: `js/domain/questions/listen_pick_hanzi.js`, `pick_pinyin.js`
- [x] **S18**: `js/domain/session.js`, `tests/session.test.js`
- [x] **S19**: `js/domain/migrate.js`, `js/services/storage.js` (kèm chuỗi sao lưu có checksum)
- [x] **S20**: `js/services/audio.js`
- [x] **S21**: `index.html`, `play.html`, `js/main.js`, `js/ui/quiz.js`, `js/ui/env-guard.js`, `css/`

## Giai Đoạn 2 — Tài Khoản Google, Đồng Bộ Đám Mây & Đo Lường (S22 – S28)

- [x] **S22**: `supabase/migrations/001_init.sql`, `supabase/README.md` (3 bảng + RLS + RPC chống spam)
- [x] **S23**: `js/domain/merge.js`, `tests/merge.test.js` (Hợp nhất tiến độ đa thiết bị theo từng `itemId`)
- [x] **S24**: `js/services/auth.js`, `tests/auth.test.js` (Google OAuth + chế độ Offline tự động khi chưa cấu hình)
- [x] **S25**: `js/services/sync.js`, `tests/sync.test.js` (Đồng bộ nền 2 tầng + `visibilitychange`)
- [x] **S26**: `js/services/metrics.js`, `tests/metrics.test.js` (Đo D1/D7 ẩn danh tách iOS/Android qua RPC)
- [x] **S27**: `privacy.html` (Chính sách quyền riêng tư chuẩn Luật BVDLCN 91/2025/QH15)
- [x] **S28**: `js/ui/auth-modal.js`, cập nhật `index.html` & `js/main.js` (**Chốt `phase2-done`**)

## Giai Đoạn 3 — Bản Đồ 2D, Mặc Long, Viên Chữ & Cổng Portal (S29 – S35)

- [x] **S29**: `schemas/maps.schema.json`, `pets.schema.json`, `content/core/maps.json`, `pets/maclong.json`, ảnh map & 6 sprite Mặc Long + mở rộng `validate.py`
- [x] **S30**: `js/domain/world-state.js`, `tests/world_state.test.js` (Di chuyển trong `walkBounds`, chuyển map Portal & tính cấp tiến hóa theo EXP)
- [x] **S31**: `js/domain/orbs.js`, `tests/orbs.test.js` (Thả viên chữ trên bản đồ: viên vàng ôn SRS + viên ngọc từ mới)
- [x] **S32**: `js/world/fx-canvas.js` (Hiệu ứng hạt Canvas 2D thuần & gợn sóng khi chạm di chuyển)
- [x] **S33**: `js/world/stage.js` (Hiển thị bản đồ 2D, Mặc Long đi dạo mượt & trạng thái nghỉ tiêu hóa)
- [x] **S34**: `js/world/orb-layer.js`, `js/world/portal-layer.js` (Viên chữ chạm mở Quiz & cổng dịch chuyển thông bản đồ)
- [x] **S35**: Tích hợp Bản đồ 2D + Quiz Modal vào `index.html`, `css/world.css`, `js/main.js` (**Chốt `phase3-done`**)

## Giai Đoạn 4 — Hệ Thống NPC, 4 Mỹ Nhân, Lý Bạch/Bá Nha & Cốt Truyện (S36 – S40)

- [x] **S36**: `schemas/npcs.schema.json`, `story.schema.json`, `content/core/npcs.json`, `story/world_story.json`, ảnh NPC & mở rộng `validate.py`
- [x] **S37**: `js/domain/story.js`, `tests/story.test.js` (Mở khóa chương truyện theo điều kiện & phát bài hát MP3 / fallback hài hước)
- [x] **S38**: `js/world/npc-layer.js` (Hiển thị NPC đứng trên bản đồ 2D kèm chấm báo truyện mới)
- [x] **S39**: `js/ui/dialogue-modal.js`, `css/npc.css` (Hộp thoại chân dung NPC, nút nghe nhạc Lý Bạch/Bá Nha & Sổ Cốt Truyện)
- [x] **S40**: Tích hợp NPC & Cốt truyện vào `index.html`, `js/main.js` (**Chốt `phase4-done`**)

## Giai Đoạn 5 — Nhiệm Vụ Phụ (Side Quests) & Tủ Ngoại Trang / Hào Quang (S41 – S45)

- [x] **S41**: `schemas/quests.schema.json`, `cosmetics.schema.json`, `content/core/quests.json`, `cosmetics.json` + mở rộng `validate.py`
- [x] **S42**: `js/domain/quests.js`, `tests/quests.test.js` (Kiểm tra tiến độ, nhận thưởng EXP & mở khóa ngoại trang)
- [x] **S43**: `js/domain/cosmetics.js`, `tests/cosmetics.test.js` (Trang bị / gỡ hào quang & danh hiệu cho Mặc Long)
- [x] **S44**: `js/ui/quests-modal.js`, `css/quests.css` (Giao diện Sổ Nhiệm Vụ & Tủ Ngoại Trang)
- [x] **S45**: Tích hợp Nhiệm vụ & Ngoại trang vào `index.html`, `js/main.js` (**Chốt `phase5-done`**)

## Giai Đoạn 6 — Đấu Trường Boss HSK/TOCFL & Chứng Nhận / Voucher ECDSA P-256 (S46 – S50)

- [x] **S46**: `schemas/bosses.schema.json`, `content/core/bosses.json` + mở rộng `validate.py`
- [x] **S47**: `js/domain/boss.js`, `tests/boss.test.js` (Logic mở khóa ải Boss, rút đề thi, HP Boss/tim & lưu kỷ lục)
- [x] **S48**: `js/domain/voucher.js`, `tests/voucher.test.js`, `verify.html` (Mã chứng nhận & xác thực chữ ký số ECDSA P-256 công khai)
- [x] **S49**: `js/ui/boss-modal.js`, `css/boss.css` (Giao diện Đấu Trường Boss & sao chép mã chứng nhận)
- [x] **S50**: Tích hợp Đấu Trường Boss & `verify.html` vào `index.html`, `js/main.js`, `tools/build_site.sh` (**Chốt `phase6-done`**)

## Giai Đoạn 7 — Ghost Pets Đồng Hành, Mở Rộng Kho Từ & Chốt v1.0.0 (S51 – S55)

- [x] **S51**: `js/domain/ghost-pets.js`, `tests/ghost_pets.test.js` (Logic sinh Ghost Pets bạn học đồng hành theo ngày VN)
- [x] **S52**: `js/world/ghost-layer.js`, `css/ghost.css` (Hiển thị Ghost Pets đi dạo mờ ảo & chạm hiện lời cổ vũ)
- [x] **S53**: `content/core/items/hsk1_p02.json` & cập nhật `pack.json` (Mở rộng thêm 20 chữ Hán HSK 1 → tổng 40 chữ)
- [x] **S54**: Tích hợp Ghost Pets vào `index.html`, `js/main.js` & cập nhật `README.md` hướng dẫn vận hành
- [x] **S55**: Kiểm tra toàn diện (`tests/release_smoke.test.js`), nâng `package.json` lên `1.0.0` & chốt phát hành **`v1.0.0`** 🎉
