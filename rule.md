# QUY TẮC BẮT BUỘC CỦA DỰ ÁN (EDTECH_HOME)
1. Tech Stack:
   - `client/`: Vite + React (CHỈ dùng JavaScript .jsx/.js, TUYỆT ĐỐI KHÔNG dùng TypeScript) + Tailwind CSS + Framer Motion + socket.io-client + Lucide Icons. Dữ liệu lưu dạng `.json`.
   - `server/`: Node.js + Express + Socket.io + Multer + Cors (ES Modules).
2. Giao diện chuẩn Todo Math & Otsimo:
   - Font chữ: Google Font `Nunito` (bo tròn, hỗ trợ tiếng Việt).
   - Nút bấm & thẻ học: Thiết kế khối nổi 3D (`border-b-[6px]` màu đậm hơn, bấm xuống dịch `translate-y-[4px]`).
   - Sảnh chọn bài: Nền xanh bạc hà `#4DB68D`, thẻ chế độ chơi hình TV có 2 chân nhỏ và biển gỗ gắn lá.
   - Màn hình làm bài: Nền sáng `#F8FAFC`, thẻ bài tập trắng bo góc `rounded-[32px]`, thanh tiến độ xanh lá `#22C55E` dày `16px`.
3. Nguyên tắc sư phạm (Chống quá tải cho trẻ ADHD & chậm ngôn ngữ):
   - Mọi nhãn chữ trên giao diện học của bé tối đa 2-3 từ tiếng Việt ngắn gọn, cỡ chữ >= 24px, vùng kéo thả >= 80x80px.
   - Cấm dùng tiếng còi báo lỗi gắt; mọi thao tác đều có âm thanh Web Audio API êm dịu.