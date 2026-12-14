# STEP/LAB — Website Bán Giày Đa Thương Hiệu

![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7.10-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%20%2F%2018-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

> **Lưu ý mục đích sử dụng:** STEP/LAB là đồ án cuối kỳ học phần **Lập trình Web**, phục vụ mục đích học tập và nghiên cứu, **phi thương mại**. Cổng thanh toán trực tuyến trong hệ thống chỉ sử dụng môi trường **VNPAY Sandbox**, không phát sinh giao dịch tiền thật.

---

## Mục lục

1. [Giới thiệu dự án](#1-giới-thiệu-dự-án)
2. [Trải nghiệm trực tuyến](#2-trải-nghiệm-trực-tuyến)
3. [Các chức năng chính](#3-các-chức-năng-chính)
4. [Nghiệp vụ thanh toán VNPAY](#4-nghiệp-vụ-thanh-toán-vnpay)
5. [Công nghệ sử dụng](#5-công-nghệ-sử-dụng)
6. [Kiến trúc hệ thống](#6-kiến-trúc-hệ-thống)
7. [Cấu trúc thư mục](#7-cấu-trúc-thư-mục)
8. [Hướng dẫn cài đặt và chạy local](#8-hướng-dẫn-cài-đặt-và-chạy-local)
9. [Hướng dẫn chạy bằng Docker](#9-hướng-dẫn-chạy-bằng-docker)
10. [Triển khai trực tuyến](#10-triển-khai-trực-tuyến)
11. [Biến môi trường](#11-biến-môi-trường)
12. [Hướng dẫn demo](#12-hướng-dẫn-demo)
13. [Kiểm thử](#13-kiểm-thử)
14. [Thành viên thực hiện và mục đích sử dụng](#14-thành-viên-thực-hiện-và-mục-đích-sử-dụng)

---

## 1. Giới thiệu dự án

**STEP/LAB** là website thương mại điện tử chuyên kinh doanh giày đa thương hiệu, được xây dựng trong khuôn khổ đồ án cuối kỳ môn **Lập trình Web**. Hệ thống hướng tới quy trình đặt hàng, quản lý tồn kho và xác thực an toàn sát với thực tế vận hành:

- **Khách hàng (Storefront):** Khám phá danh mục giày đa thương hiệu, chọn phối màu và kích thước theo tồn kho thực tế, đặt hàng với tài khoản thành viên hoặc khách vãng lai (Guest), xác thực OTP qua email, thanh toán COD hoặc VNPAY Sandbox, và theo dõi vòng đời đơn hàng.
- **Quản trị viên (Admin Portal):** Quản lý tập trung thương hiệu, danh mục, sản phẩm, phối màu, hình ảnh, size/tồn kho, đơn hàng, khách hàng, đánh giá sản phẩm và tài khoản quản trị.

---

## 2. Trải nghiệm trực tuyến

| Thành phần | Đường dẫn | Ghi chú |
|---|---|---|
| **Website (Frontend)** | https://steplab-silk.vercel.app | Triển khai trên Vercel Hobby |
| **Backend API** | https://steplab-api.onrender.com | Health check: `/api/health` |
| **Trang quản trị (Admin)** | https://steplab-silk.vercel.app/admin/login | Xem mục [Hướng dẫn demo](#12-hướng-dẫn-demo) |

> **Lưu ý khi truy cập bản trực tuyến:**
> - Backend sử dụng gói **Render Free**, do đó service có thể tự ngủ khi không có lưu lượng và cần khoảng 30–60 giây để khởi động lại ở yêu cầu đầu tiên.
> - Thanh toán trực tuyến chỉ sử dụng **VNPAY Sandbox** để mô phỏng quy trình thanh toán, **không giao dịch tiền thật**.

---

## 3. Các chức năng chính

### Khách hàng (Storefront & Member)
- **Khám phá sản phẩm:** Tìm kiếm, lọc theo thương hiệu/danh mục/màu sắc/khoảng giá, sắp xếp, phân trang và xem chi tiết sản phẩm.
- **Phối màu & kích thước:** Chuyển đổi phối màu (`Colorway`), xem bộ ảnh sản phẩm, chọn kích thước (`Variant`) theo tồn kho khả dụng.
- **Giỏ hàng:** Lưu giỏ hàng phía trình duyệt và đối chiếu lại báo giá, trạng thái bán, tồn kho từ máy chủ trước khi đặt hàng.
- **Tài khoản & xác thực:** Đăng ký, đăng nhập bằng email/mật khẩu, **Google Login** (kèm quy tắc liên kết tài khoản và thiết lập/đặt lại mật khẩu), cập nhật hồ sơ cá nhân.
- **Đặt hàng cho Member & Guest:** Hỗ trợ đặt hàng cả khi đã đăng nhập hoặc mua nhanh không cần tài khoản; xác thực email đặt hàng bằng mã **OTP** gửi qua SMTP (kèm cơ chế idempotency qua `CheckoutIntent`).
- **Thanh toán COD & VNPAY Sandbox:** Hỗ trợ thanh toán khi nhận hàng (COD) và thanh toán qua cổng VNPAY Sandbox (`VNBANK`, `VNPAYQR`).
- **Theo dõi & quản lý đơn hàng:** Tra cứu đơn hàng Guest (theo mã đơn + số điện thoại), xem lịch sử/chi tiết đơn hàng Member, xem timeline trạng thái, hủy đơn hoặc xác nhận đã nhận hàng, đánh giá sản phẩm sau khi mua hợp lệ.
- **Email tự động:** Gửi email OTP xác thực, email xác nhận đơn hàng COD, email xác nhận thanh toán VNPAY thành công và email thông báo đổi mật khẩu thông qua hàng đợi `EmailOutbox`.

### Quản trị viên (Admin Portal)
- **Dashboard:** Thống kê tổng quan đơn hàng, doanh thu, sản phẩm, khách hàng và cảnh báo tồn kho.
- **Quản lý sản phẩm & tồn kho:** Tạo/sửa sản phẩm, quản lý phối màu, kích thước (`Variant`) và cập nhật số lượng tồn kho.
- **Quản lý thương hiệu & danh mục:** Thêm, chỉnh sửa, bật/tắt trạng thái hiển thị thương hiệu (`Brand`) và danh mục (`Category`).
- **Quản lý hình ảnh:** Upload và sắp xếp ảnh sản phẩm/thương hiệu (lưu trữ trên **Cloudinary** ở môi trường production hoặc thư mục `uploads` ở local).
- **Quản lý đơn hàng & khách hàng:** Xem danh sách/chi tiết đơn hàng, cập nhật trạng thái xử lý đơn, theo dõi khách hàng, đánh giá sản phẩm (`Review`) và tài khoản quản trị (`AdminAccount`).

---

## 4. Nghiệp vụ thanh toán VNPAY

Luồng thanh toán **VNPAY Sandbox** được thiết kế dựa trên **IPN** và quản lý giữ hàng theo thời hạn cố định:

- **Thời hạn giao dịch & giữ đơn:**
  - Mỗi phiên thanh toán VNPAY (`PaymentAttempt`) có hiệu lực tối đa **15 phút (900 giây)**.
  - Mỗi đơn hàng VNPAY giữ đơn và giữ tồn kho (`StockReservation` trạng thái `HELD`) tối đa **30 phút (1800 giây)** kể từ lúc tạo đơn. Thời gian của phiên thanh toán mới bằng `min(900 giây, thời gian giữ đơn còn lại)`.
  - Deadline 30 phút là **cố định**, tuyệt đối không gia hạn khi tiếp tục phiên hoặc thanh toán lại. Theo chính sách nội bộ của STEP/LAB (`MIN_VNPAY_ATTEMPT_WINDOW_MS = 60000`), hệ thống không tạo phiên VNPAY mới nếu thời gian giữ đơn còn lại dưới 60 giây (khách vẫn có thể chuyển sang COD trước khi hết hạn 30 phút).
- **Xác nhận thanh toán qua IPN:**
  - **IPN hợp lệ** (đã xác thực chữ ký HMAC-SHA512, `vnp_TmnCode`, `vnp_TxnRef`, `vnp_Amount`, `vnp_ResponseCode = 00`, `vnp_TransactionStatus = 00`) là nguồn xác nhận kết quả tài chính chính thức (`PAID`), chuyển reservation sang `SOLD` và đưa email xác nhận thanh toán vào outbox đúng một lần.
  - **Return URL** chỉ kiểm tra chữ ký để ghi audit và hiển thị trạng thái cho người dùng; không tự xác nhận đơn `PAID` hay `FAILED`.
  - **Không còn sử dụng QueryDR** trong runtime (loại bỏ hoàn toàn khỏi code vận hành do giới hạn kết nối/hành vi QueryDR trên môi trường Sandbox).
- **Tiếp tục thanh toán, thanh toán lại & chuyển COD:**
  - **Tiếp tục phiên hiện tại (Resume):** Khi khách vô tình thoát cổng VNPAY (đóng tab, quay lại trang) mà phiên `PENDING` vẫn còn trong hạn 15 phút và chưa có Return/IPN kết thúc, hệ thống cho phép mở lại đúng URL/attempt/`TxnRef` ban đầu mà không tạo thêm đơn, attempt hay trừ tồn kho lần hai.
  - **Thanh toán lại (Retry):** Chỉ mở khi IPN hợp lệ xác nhận giao dịch thất bại dứt điểm (nhóm mã từ chối/lỗi chưa trừ tiền theo bảng mã VNPAY chính thức, `vnp_TransactionStatus = 02`), trong khi đơn còn hạn 30 phút và tồn kho vẫn `HELD`. Khách có thể chọn lại **VNPAY QR** (`VNPAYQR`), **Thẻ nội địa** (`VNBANK`) hoặc chuyển **COD** trên cùng một đơn hàng.
  - **Chuyển sang COD:** Giữ nguyên đơn hàng, sản phẩm và reservation (chuyển sang `SOLD`), đặt `paymentMethod = COD`, xóa deadline VNPAY và gửi email xác nhận đơn COD một lần.
  - **Thiếu IPN / trạng thái chưa xác định:** Không tự coi là thất bại; hết 15 phút phiên chuyển sang `NEEDS_RECONCILIATION` (*Đang chờ xác nhận thanh toán*) và khóa retry/COD để chống thanh toán trùng.
- **Hết hạn 30 phút, IPN đến muộn & thanh toán trùng:**
  - Khi quá 30 phút mà đơn chưa hoàn tất thanh toán (hoặc chưa chuyển COD), worker nền (chạy mỗi 10 giây) kết hợp cơ chế đồng bộ khi API được gọi sẽ tự động hủy đơn (`CANCELLED`), hoàn trả tồn kho đúng một lần và giữ nguyên lịch sử đơn hàng.
  - IPN thành công đến sau khi đơn đã hủy/hết hạn (`LATE_PAYMENT`) hoặc sau khi đơn đã thanh toán/chuyển COD (`DUPLICATE_PAYMENT`) sẽ được ghi nhận vào `PaymentException` (và đặt `REFUND_REQUIRED` nếu cần), không tự động hồi sinh đơn hay trừ tồn kho lại.

---

## 5. Công nghệ sử dụng

| Nhóm | Công nghệ & Phiên bản xác minh trong repository |
|---|---|
| **Frontend** | React `19.2`, React Router `7.18`, Vite `8.3`, Tailwind CSS `4.3`, Oxlint `1.81` |
| **Backend** | Node.js `22` (Docker image), Express `4.21`, REST API |
| **Database & ORM** | PostgreSQL (`16` trên Docker local / `18.7` trên Neon), Prisma ORM `7.10` (`@prisma/client`, `@prisma/adapter-pg`), `pg 8.23` |
| **Authentication** | JWT (`jsonwebtoken 9.0`) tách riêng Member & Admin, `bcryptjs 3.0`, Google Identity Services & `google-auth-library 10.5` |
| **Email** | Nodemailer `7.0`, hàng đợi `EmailOutbox` chạy nền, Brevo SMTP (production) |
| **Payment Gateway** | VNPAY Sandbox API v2.1.0 (ký HMAC-SHA512, IPN & Return URL) |
| **Image Storage** | Cloudinary `2.11` (production), Multer `2.4` & local disk `/api/uploads` (development/Docker) |
| **Docker** | Docker Compose, Caddy `2.10` (reverse proxy `/api/*` và phục vụ SPA) |
| **Hosting** | Vercel Hobby (Frontend), Render Free (Backend), Neon Free (PostgreSQL), Cloudinary Free (Media) |

---

## 6. Kiến trúc hệ thống

```mermaid
flowchart LR
    User["Trình duyệt Khách hàng / Admin"] -->|"HTTPS"| Vercel["Frontend React + Vite (Vercel)"]
    Vercel -->|"/api/* Rewrite"| Render["Backend Express + Workers (Render)"]
    User -->|"Google Sign-In (ID Token)"| Google["Google Authentication"]
    Render -->|"Xác thực ID Token"| Google
    Render -->|"Prisma ORM + pg"| Neon["PostgreSQL (Neon)"]
    Render -->|"Upload & quản lý ảnh"| Cloudinary["Cloudinary"]
    Render -->|"SMTP (EmailOutbox Worker)"| Brevo["Brevo SMTP"]
    User -->|"Chuyển hướng thanh toán / Return URL"| VNPAY["VNPAY Sandbox"]
    VNPAY -->|"IPN Callback (GET /api/payments/vnpay/ipn)"| Render
```

- **Frontend (Vercel)** phục vụ giao diện React SPA và cấu hình rewrite toàn bộ đường dẫn `/api/*` sang Backend trên Render thông qua `client/vercel.json`.
- **Backend (Render)** xử lý REST API, chạy đồng thời các worker nền trong `deploy/api-entrypoint.mjs` (gồm gửi `EmailOutbox`, tự động hoàn tất đơn đã giao sau 48 giờ, và quét hết hạn thanh toán/hoàn tồn kho VNPAY).
- **VNPAY Sandbox** nhận khách hàng qua redirect từ trình duyệt, trả **Return URL** về backend để ghi nhận audit và chuyển hướng về trang kết quả `/payment-result`, đồng thời gọi **IPN** trực tiếp về backend để xác nhận thanh toán.

---

## 7. Cấu trúc thư mục

```text
shoe-store-webapp/
├── client/                         # Frontend React + Vite + Tailwind CSS
│   ├── public/                     # Tài nguyên tĩnh
│   ├── src/
│   │   ├── components/             # UI storefront, checkout, order, admin
│   │   ├── context/                # AuthContext, AdminAuthContext, CartContext
│   │   ├── pages/                  # Trang khách hàng & trang quản trị Admin
│   │   ├── services/               # Giao tiếp REST API
│   │   └── utils/                  # Format dữ liệu, presentation & storage helpers
│   ├── Dockerfile                  # Build Vite + Caddy cho Docker
│   ├── package.json
│   └── vercel.json                 # Rewrite /api/* sang Backend Render
├── server/                         # Backend Node.js + Express + Prisma
│   ├── prisma/
│   │   ├── migrations/             # Lịch sử migration PostgreSQL (8 migrations)
│   │   ├── bootstrap-admin.js      # Tạo tài khoản Admin đầu tiên
│   │   ├── prepare-test-database.js# Chuẩn bị database test cô lập
│   │   ├── schema.prisma           # Lược đồ dữ liệu PostgreSQL
│   │   └── seed.js                 # Nạp dữ liệu mẫu catalog từ resources/
│   ├── src/
│   │   ├── config/                 # Cấu hình DB, VNPAY, upload, shipping
│   │   ├── controllers/            # Controllers xử lý HTTP request
│   │   ├── email/                  # SMTP mailer & template email
│   │   ├── middlewares/            # Auth JWT, error handler, upload
│   │   ├── routes/                 # Khai báo REST API endpoints
│   │   ├── services/               # Business logic & background workers
│   │   └── utils/                  # Ký VNPAY, password, validation, error
│   ├── test/                       # Unit & integration tests (node --test)
│   ├── Dockerfile                  # Image production cho Backend & Render
│   └── package.json
├── deploy/                         # Cấu hình Docker & scripts vận hành
│   ├── api-entrypoint.mjs          # Khởi động API server kèm các worker nền
│   ├── api-healthcheck.mjs         # Healthcheck container API
│   ├── Caddyfile                   # Reverse proxy /api/* & phục vụ SPA
│   └── local.env.example           # Mẫu biến môi trường cho Docker Compose
├── docs/                           # Tài liệu đặc tả, database, quyết định & deploy
├── resources/                      # Dữ liệu sản phẩm, ảnh gốc và branding
├── compose.yaml                    # Docker Compose stack (db, migrate, api, web)
└── README.md
```

---

## 8. Hướng dẫn cài đặt và chạy local

### Yêu cầu môi trường
- **Node.js** `20+` (khuyên dùng `22` để khớp môi trường container) và **npm**.
- **PostgreSQL** `16+` (hoặc dùng PostgreSQL qua Docker).

### Bước 1: Clone repository và cài đặt dependencies

```bash
git clone https://github.com/nnam099/shoe-store-webapp.git
cd shoe-store-webapp
```

Cài đặt dependencies cho Backend và Frontend:

```bash
cd server && npm ci
cd ../client && npm ci
```

### Bước 2: Cấu hình biến môi trường

Sao chép file mẫu và điền giá trị phù hợp cho máy local (không commit `.env`):

- `server/.env` từ [server/.env.example](server/.env.example)
- `client/.env` từ [client/.env.example](client/.env.example)

> Lưu ý: `GOOGLE_CLIENT_ID` ở `server/.env` và `VITE_GOOGLE_CLIENT_ID` ở `client/.env` phải khớp nhau nếu bật Google Login. Các tính năng Email OTP / VNPAY Sandbox chỉ hoạt động khi cung cấp cấu hình SMTP / Sandbox hợp lệ.

### Bước 3: Khởi tạo database, migration và seed dữ liệu

Đảm bảo PostgreSQL đang chạy và `DATABASE_URL` trong `server/.env` trỏ tới database development (ví dụ `shoe_store_dev`):

```bash
cd server
npx prisma generate
npx prisma migrate status
npx prisma migrate deploy
npm run seed
```

Tạo tài khoản Admin đầu tiên (nếu database chưa có Admin):

```bash
npm run bootstrap-admin -- --email admin@example.com --name "Store Admin"
```

### Bước 4: Chạy Backend và Frontend

Mở terminal 1 — chạy Backend:

```bash
cd server
npm run dev
```

Mở terminal 2 — chạy Frontend:

```bash
cd client
npm run dev
```

### Địa chỉ truy cập local
- **Frontend:** `http://localhost:5173` (Vite tự động proxy `/api` sang `http://localhost:5000`)
- **Backend API:** `http://localhost:5000`
- **Health Check:** `http://localhost:5000/api/health`
- **Admin Portal:** `http://localhost:5173/admin/login`

---

## 9. Hướng dẫn chạy bằng Docker

### Điều kiện cần thiết
- Đã cài đặt **Docker** và **Docker Compose**.

### Bước 1: Cấu hình biến môi trường Docker

Tạo file `deploy/.env` từ [deploy/local.env.example](deploy/local.env.example) và thay thế toàn bộ giá trị `REPLACE_WITH_*` bằng mật khẩu/secret cục bộ của bạn (giữ `DATABASE_URL` trỏ host `db:5432`).

### Bước 2: Build và khởi động hệ thống

```bash
docker compose --env-file deploy/.env build
docker compose --env-file deploy/.env up -d db
docker compose --env-file deploy/.env --profile tools run --rm migrate
docker compose --env-file deploy/.env up -d api web
docker compose --env-file deploy/.env ps
```

### Truy cập website Docker local
- **Website:** `http://localhost:8080` (hoặc theo biến `HTTP_PORT` trong `deploy/.env`)
- **Health API:** `http://localhost:8080/api/health`
- **Admin Portal:** `http://localhost:8080/admin/login`

### Dừng hệ thống và lưu ý persistent volumes

Để dừng ứng dụng mà **không làm mất dữ liệu**:

```bash
docker compose --env-file deploy/.env stop web api
```

Các volume `postgres_data`, `uploads_data`, `caddy_data` và `caddy_config` lưu dữ liệu bền vững giữa các lần khởi động lại. **Không chạy** `docker compose down --volumes` trừ khi bạn chủ ý xóa toàn bộ database và file upload.

---

## 10. Triển khai trực tuyến

| Dịch vụ | Vai trò | Cấu hình vận hành chính |
|---|---|---|
| **Vercel (Hobby)** | Lưu trữ & phục vụ Frontend React/Vite | Root directory `client`, `client/vercel.json` rewrite `/api/:path*` sang Render Backend và fallback SPA về `/index.html` |
| **Render (Free)** | Chạy Backend Express & worker nền | Build từ `server/Dockerfile` (build context `.`), cổng `5000`, health check `/api/health`, region Singapore |
| **Neon (Free)** | Cơ sở dữ liệu PostgreSQL 18.7 | `DATABASE_URL` (pooled) cho runtime và `DIRECT_URL` cho Prisma CLI migration |
| **Cloudinary (Free)** | Lưu trữ hình ảnh quản trị | Kích hoạt qua `STORAGE_PROVIDER=cloudinary` cùng bộ key tài khoản Cloudinary |
| **Brevo SMTP** | Gửi email giao dịch | Cấu hình qua `SMTP_HOST`, `SMTP_PORT=2525` (hoặc `587`), `SMTP_USER`, `SMTP_PASS` cùng `EmailOutbox` worker |
| **Google OAuth** | Đăng nhập bằng tài khoản Google | Cấu hình `VITE_GOOGLE_CLIENT_ID` (client) và `GOOGLE_CLIENT_ID` (server), khớp Authorized JavaScript Origins với domain Vercel |
| **VNPAY Sandbox** | Cổng thanh toán thử nghiệm | Trỏ `VNP_SANDBOX_URL`, `PUBLIC_BASE_URL` (Render URL) và callback IPN/Return công khai |

---

## 11. Biến môi trường

> **Nguyên tắc bảo mật:** Tuyệt đối không đưa secret, JWT key, database URL thật, mật khẩu SMTP, Cloudinary API secret hay VNPAY Hash Secret vào mã nguồn hoặc Git.

### Backend (`server/.env.example`)

| Biến | Giá trị mẫu / Mô tả |
|---|---|
| `PORT` | `5000` — Cổng lắng nghe của Express server |
| `DATABASE_URL` | `postgresql://user:pass@localhost:5432/shoe_store_dev` — Chuỗi kết nối PostgreSQL chính (pooled trên Neon) |
| `DIRECT_URL` | Để trống ở local; dùng direct URL khi chạy Prisma CLI trên Neon |
| `DATABASE_URL_TEST` | `postgresql://user:pass@localhost:5432/shoe_store_test` — Database test cô lập cho integration tests |
| `SHIPPING_FEE` | `30000` — Phí vận chuyển mặc định (VND) |
| `JWT_MEMBER_SECRET` / `JWT_MEMBER_EXPIRES_IN` | Chuỗi bí mật ký JWT Member (≥ 32 ký tự) và thời hạn token (vd `8h`) |
| `JWT_ADMIN_SECRET` / `JWT_ADMIN_EXPIRES_IN` | Chuỗi bí mật riêng ký JWT Admin và thời hạn token (vd `8h`) |
| `OTP_HMAC_SECRET` / `SECURITY_HASH_SECRET` | Hai chuỗi bí mật riêng phục vụ băm OTP và rate-limit/bảo mật |
| `GOOGLE_CLIENT_ID` | Client ID từ Google Cloud Console (khớp với Frontend) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` | Cấu hình máy chủ SMTP (vd `587`/`false`, hoặc `2525` trên Render với Brevo) |
| `SMTP_USER`, `SMTP_PASS` | Tài khoản & mật khẩu SMTP (lấy từ dịch vụ mail, không lưu vào repo) |
| `MAIL_FROM_NAME`, `MAIL_FROM_ADDRESS` | Tên và địa chỉ email người gửi (`STEP/LAB`) |
| `EMAIL_WORKER_INTERVAL_MS`, `EMAIL_WORKER_BATCH_SIZE` | Chu kỳ quét (`10000` ms) và kích thước lô (`20`) cho `EmailOutbox` |
| `STORAGE_PROVIDER`, `PRODUCT_IMAGE_UPLOAD_DIR` | `local` (lưu tại `uploads`) hoặc `cloudinary` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Thông số tài khoản Cloudinary khi `STORAGE_PROVIDER=cloudinary` |
| `TRUST_PROXY_HOPS` | `0` ở local, `1` sau reverse proxy (Caddy/Render) |
| `APP_BASE_URL` | `http://localhost:5173` (local) hoặc URL Frontend production |
| `PUBLIC_BASE_URL` | URL Backend công khai dùng làm gốc cho `vnp_ReturnUrl` (vd `https://steplab-api.onrender.com`) |
| `VNP_ENVIRONMENT` | `SANDBOX` |
| `VNP_TMN_CODE`, `VNP_HASH_SECRET` | Mã Terminal và Secret do VNPAY Sandbox cấp |
| `VNP_SANDBOX_URL` | `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html` |
| `VNP_EXPIRE_SECONDS` | `900` — Thời hạn mỗi phiên thanh toán VNPAY (giây, tối đa `900`) |
| `VNP_RECONCILE_INTERVAL_MS` | `10000` — Chu kỳ quét xử lý đơn/phiên VNPAY hết hạn (ms) |

### Frontend (`client/.env.example`) & Docker (`deploy/local.env.example`)

| Biến | Mô tả |
|---|---|
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Client ID cho phía trình duyệt |
| `COMPOSE_PROJECT_NAME`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Tên project Compose và thông số database cục bộ cho Docker |
| `HTTP_PORT`, `HTTPS_PORT`, `SITE_ADDRESS` | Cổng HTTP/HTTPS (`8080`/`8443`) và địa chỉ Caddy (`:80` ở local) |

---

## 12. Hướng dẫn demo

### 1. Trải nghiệm mua hàng COD
1. Truy cập https://steplab-silk.vercel.app (hoặc `http://localhost:5173`), chọn sản phẩm, phối màu và kích thước rồi thêm vào giỏ hàng.
2. Vào giỏ hàng và chuyển tới trang thanh toán (`/checkout`).
3. Điền thông tin người nhận, thực hiện gửi và xác thực mã **OTP** qua email.
4. Chọn phương thức **Thanh toán khi nhận hàng (COD)** và xác nhận đặt hàng.
5. Kiểm tra email xác nhận đơn hàng được gửi và theo dõi đơn tại **Tra cứu đơn hàng** (`/order-lookup`) hoặc **Đơn hàng của tôi** (`/account/orders`).

### 2. Trải nghiệm thanh toán VNPAY Sandbox
1. Tại bước thanh toán, chọn **VNPAY Sandbox** và kênh **Thẻ ATM/tài khoản nội địa (dùng thẻ NCB Sandbox)** hoặc **VNPAY QR**.
2. Khi trình duyệt chuyển sang cổng VNPAY Sandbox, có thể sử dụng thông tin thẻ test NCB do VNPAY Sandbox cung cấp trên màn hình cổng để hoàn tất giao dịch giả lập.
3. Sau khi hoàn tất, VNPAY chuyển hướng về `/payment-result` và gửi **IPN** về Backend; đơn hàng chuyển sang trạng thái **Đã thanh toán**, tồn kho chuyển `SOLD` và hệ thống gửi email xác nhận thanh toán.

### 3. Trải nghiệm Tiếp tục thanh toán, Retry và Chuyển sang COD
- **Tiếp tục thanh toán (Resume):** Khi đang ở cổng VNPAY mà chưa bấm hủy hoặc thanh toán (ví dụ đóng tab/quay lại website trong vòng 15 phút), trạng thái đơn hiển thị **Chờ thanh toán** kèm đồng hồ đếm ngược 15 phút / 30 phút và nút **Tiếp tục thanh toán** hoặc **Kiểm tra thanh toán**.
- **Thanh toán lại (Retry):** Khi bấm **Hủy thanh toán** trên cổng VNPAY Sandbox và IPN trả mã thất bại hợp lệ, nút **Thanh toán ngay** sẽ xuất hiện. Khách có thể chọn lại `VNBANK` hoặc `VNPAYQR` trên chính đơn hàng đó mà không tạo đơn trùng hay bị giữ trừ hàng 2 lần (deadline 30 phút giữ nguyên).
- **Chuyển sang COD:** Sau khi giao dịch VNPAY trước được IPN xác nhận thất bại và đơn vẫn còn trong hạn 30 phút, khách có thể chọn **Chuyển sang COD** ngay tại trang kết quả thanh toán.

### 4. Trải nghiệm quản trị (Admin Portal)
- Truy cập `/admin/login` (trên bản trực tuyến: https://steplab-silk.vercel.app/admin/login hoặc Docker local `http://localhost:18080/admin/login`).
- Tài khoản demo do Owner thiết lập cho môi trường demo đồ án:
  - **Email:** `admin.ltw2026@gmail.com`
  - **Mật khẩu:** `Adminltw2026`
- Sau khi đăng nhập, có thể xem Dashboard, quản lý sản phẩm, phối màu, size/tồn kho, thương hiệu, danh mục, đơn hàng, khách hàng và đánh giá.
- **Lưu ý bảo mật:** Tài khoản trên chỉ phục vụ kiểm thử/chấm đồ án, không tái sử dụng cho hệ thống thực tế. Có thể đổi mật khẩu trực tiếp tại mục **Tài khoản quản trị → Đổi mật khẩu của tôi**. Tuyệt đối không công khai thông tin đăng nhập các dịch vụ hạ tầng (Render, Vercel, Neon, Cloudinary, Brevo).

---

## 13. Kiểm thử

### Các script kiểm thử hiện có

**Backend (`server/package.json`):**

```bash
cd server
npm run db:test:prepare     # Tạo & migrate database test cô lập (shoe_store_test)
npm run db:test:seed        # Chuẩn bị & seed dữ liệu mẫu cho shoe_store_test (khi cần)
npm run test:unit           # Chạy toàn bộ unit tests (test/*.unit.test.js)
npm run test:integration    # Chạy toàn bộ integration tests trên shoe_store_test
npm test                    # Chạy toàn bộ unit + integration tests
```

**Frontend (`client/package.json`):**

```bash
cd client
npm run lint                # Kiểm tra mã nguồn bằng Oxlint
npm run build               # Kiểm tra build production bằng Vite
```

> **Lưu ý an toàn dữ liệu:** Integration tests có thao tác ghi/xóa dữ liệu thử nghiệm và được bảo vệ bởi `server/test/setupTestEnv.js` + `testDatabaseGuard.js` để bắt buộc trỏ vào database test cô lập (`shoe_store_test`), không trỏ tới database development hay production.

### Ghi nhận nghiệm thu
- Owner đã trực tiếp kiểm thử và nghiệm thu hệ thống trên môi trường triển khai thực tế (Vercel + Render + Neon + Brevo + Cloudinary + Google Login + VNPAY Sandbox, bao gồm luồng đặt hàng COD, thanh toán VNPAY thành công qua IPN, hủy thanh toán nhận IPN thất bại, retry VNPAY không gia hạn deadline, và chuyển sang COD không trừ tồn kho trùng).
- Riêng trường hợp đơn VNPAY mới tạo hết hạn tự động sau lần cập nhật gần nhất chưa phát sinh mẫu thực tế mới trên production DB (đã được kiểm chứng thông qua integration test cô lập và lịch sử các đơn hết hạn trước đó).

---

## 14. Thành viên thực hiện và mục đích sử dụng

- **Mục đích sử dụng:** Đồ án cuối kỳ học phần **Lập trình Web**, xây dựng với mục tiêu học tập, thực hành kiến trúc web full-stack và triển khai hệ thống hoàn chỉnh; **không kinh doanh thương mại thực tế**.
- **Tài liệu kỹ thuật tham chiếu trong repository:**
  - [docs/DECISIONS.md](docs/DECISIONS.md) — Các quyết định nghiệp vụ & thanh toán VNPAY
  - [docs/DATABASE.md](docs/DATABASE.md) — Thiết kế lược đồ cơ sở dữ liệu
  - [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Hướng dẫn triển khai Docker & vận hành
  - [docs/spec/](docs/spec/) — Tài liệu đặc tả nghiệp vụ
