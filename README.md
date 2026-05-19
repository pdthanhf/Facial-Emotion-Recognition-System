# Hệ thống Nhận diện Cảm xúc Khuôn mặt (Facial Emotion Recognition System)

Đây là dự án Đồ án tốt nghiệp hệ kỹ sư CNTT, xây dựng một ứng dụng Fullstack tích hợp mô hình Học sâu (Deep Learning) để nhận diện cảm xúc khuôn mặt theo thời gian thực qua Camera.

## Tính năng chính
- **Real-time Recognition:** Nhận diện cảm xúc (Vui, buồn, tức giận, ngạc nhiên, bình thường...) trực tiếp từ Webcam/Camera.
- **Dashboard Analytics:** Thống kê lịch sử dữ liệu cảm xúc, hiển thị biểu đồ phân tích dữ liệu trực quan.
- **User Management:** Hệ thống đăng nhập, phân quyền và bảo mật tuyến đường (Protected Routes).
- **Dish/Menu Management:** (Nếu hệ thống có phần gợi ý món ăn/dịch vụ dựa trên cảm xúc, bạn ghi thêm vào đây).

## Công nghệ sử dụng
- **Frontend:** React.js, Vite, Tailwind CSS, Context API.
- **Backend:** Python, FastAPI, RESTful API.
- **Database:** MongoDB (Sử dụng ODM Motor/PyMongo để kết nối bất đồng bộ).
- **AI/Deep Learning:** OpenCV (Haarcascade), TensorFlow/Keras (CNN, MobileNet), Ultralytics (nếu có dùng YOLO).
- **Cloud Service:** Cloudinary (Lưu trữ hình ảnh/avatar).

## Cấu trúc thư mục chính
```text
CAMXUC/
├── backend/            # Mã nguồn Server FastAPI & AI Engine
│   ├── core/           # Cấu hình hệ thống & Bảo mật (JWT)
│   ├── database/       # Kết nối MongoDB
│   ├── engine/         # Xử lý Logic AI & Nhận diện cảm xúc
│   ├── models/         # Lưu trữ trọng số mô hình (.h5 - cục bộ)
│   ├── routers/        # Các tuyến API (Auth, Dashboard, History...)
│   └── services/       # Xử lý logic nghiệp vụ (Cloudinary, AI...)
├── frontend/           # Mã nguồn Giao diện React
│   ├── public/         # Tài nguyên tĩnh
│   └── src/            # Components, Pages, Context, App.jsx
└── README.md           # Hướng dẫn này