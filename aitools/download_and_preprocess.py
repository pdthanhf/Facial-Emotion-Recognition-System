import os
import requests
import cv2
import numpy as np
from pymongo import MongoClient

# 1. Kết nối MongoDB
client = MongoClient("mongodb://localhost:27017/") 
db = client["NhaHangDB"]  
logs_collection = db["NhatKyCamXuc"]

# 2. Khởi tạo bộ nhận diện khuôn mặt của OpenCV (Haar Cascade)
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

base_dir = "My_Retrain_Dataset"
os.makedirs(base_dir, exist_ok=True)

# ==========================================
# 3. CHỈNH SỬA QUAN TRỌNG: Lọc chỉ tải ảnh ĐÃ DUYỆT
# ==========================================
# LƯU Ý: Nếu trong Database của bạn, trường đánh dấu đã duyệt tên là khác 
# (ví dụ: "status": "approved" hay "da_kiem_duyet": True), hãy thay đổi cho khớp nhé!
valid_logs = logs_collection.find({
    "evidence_url": {"$ne": ""}, 
    "evidence_url": {"$exists": True},
    "status": "approved_for_train"  # <--- Bộ lọc chỉ lấy những ảnh đã được duyệt để huấn luyện
    #"is_reviewed": True  # <--- Bộ lọc chặn các ảnh chưa duyệt/sai nhãn
})

count = 0

print("Bắt đầu tải, cắt khuôn mặt và chuẩn hóa về 48x48...")

for log in valid_logs:
    emotion = log.get("emotion")
    img_url = log.get("evidence_url")
    
    if emotion and img_url:
        folder_name = emotion.replace(" ", "_").upper()
        if folder_name == "BINH_THUONG":
            folder_name = "BINHTHUONG"
        emotion_dir = os.path.join(base_dir, folder_name)
        os.makedirs(emotion_dir, exist_ok=True)
        
        try:
            # Tải ảnh từ Cloudinary về RAM (không lưu file gốc để tiết kiệm ổ cứng)
            response = requests.get(img_url)
            img_array = np.frombuffer(response.content, np.uint8)
            img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
            
            # Chuyển sang ảnh xám (Grayscale)
            gray_img = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            
            # Dò tìm khuôn mặt trong ảnh
            faces = face_cascade.detectMultiScale(gray_img, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))
            
            if len(faces) > 0:
                # Lấy khuôn mặt đầu tiên tìm thấy
                (x, y, w, h) = faces[0]
                face_roi = gray_img[y:y+h, x:x+w] # Cắt vùng mặt
                
                # Resize chuẩn về 48x48
                final_face = cv2.resize(face_roi, (48, 48))
                
                # Lưu file ảnh đã xử lý
                file_path = os.path.join(emotion_dir, f"{log['_id']}.jpg")
                cv2.imwrite(file_path, final_face)
                
                count += 1
                print(f" Thành công: {folder_name} - Size: {final_face.shape}")
            else:
                print(f" Bỏ qua: Không tìm thấy khuôn mặt trong ảnh {log['_id']}")
                
        except Exception as e:
            print(f" Lỗi tải ảnh: {e}")

print(f"\n HOÀN TẤT! Đã chuẩn hóa thành công {count} ảnh 48x48.")