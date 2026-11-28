---
title: "Hello, World — viết ít code hơn, viết nhiều hơn"
date: 2026-11-28
description: "Một bài viết mẫu để xem giao diện, Markdown và đoạn mã hiển thị như thế nào."
tags: [Markdown, Blog]
---

Mình bắt đầu lại blog này với một ý tưởng đơn giản: **viết bài bằng Markdown**, đưa lên Git, rồi để CI tạo trang tĩnh. Không còn cần mở trang quản trị chỉ để đăng vài dòng ghi chép.

## Cách một bài viết được tạo

Mỗi bài là một file trong `content/posts/`. Phần đầu file chứa `title`, `date` và các trường tùy chọn như `description`, `tags`; phần sau là nội dung Markdown.

1. Viết bài trong một file `.md`.
2. Chạy `npm run dev` để xem trước kết quả.
3. Commit và push khi bài đã sẵn sàng.

> Build less, maintain less, write more.

## Một đoạn mã mẫu

Khối mã có tô màu cú pháp và nút **Copy**:

```ts
const post = {
  title: 'Hello, World',
  published: true,
}

console.log(post.title)
```

Có thể dùng *chữ nghiêng*, **chữ đậm**, `mã trong dòng`, danh sách và liên kết như [trang About](/about).

| Nội dung | Cú pháp |
| --- | --- |
| Tiêu đề | `## Tiêu đề` |
| Liên kết | `[Nhãn](https://example.com)` |
| Hình ảnh | `![Mô tả](/images/ten-anh.png)` |

Ảnh thật, nếu có, hãy đặt trong `public/images/` rồi tham chiếu bằng đường dẫn bắt đầu bằng `/images/`.
