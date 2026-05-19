import cv2
import numpy as np
import os
from tensorflow.keras.models import load_model
from tensorflow.keras.layers import Dense

class PatchedDense(Dense):
    def __init__(self, *args, **kwargs):
        kwargs.pop('quantization_config', None)
        super().__init__(*args, **kwargs)

class EmotionRecognizer:
    # BẠN CHỈ CẦN ĐỔI TÊN FILE Ở ĐÂY LÀ XONG (VD: 'best_cnn_model.h5' hoặc 'best_mobilenet.h5')
    def __init__(self, model_name='best_cnn_model.h5'): 
        
        backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        
        full_model_path = os.path.join(backend_dir, model_name)
        cascade_path = os.path.join(backend_dir, 'haarcascade_frontalface_default.xml')

        if not os.path.exists(full_model_path):
            raise FileNotFoundError(f" Lỗi: KHÔNG TÌM THẤY file model '{full_model_path}'!")

        print(f"--- Đang nạp AI Model từ: {full_model_path} ---")
        
        self.model = load_model(full_model_path, custom_objects={"Dense": PatchedDense})
        self.face_cascade = cv2.CascadeClassifier(cascade_path)
        
        # TỰ ĐỘNG NHẬN DIỆN MÔ HÌNH ĐỂ XỬ LÝ ẢNH
        self.is_mobilenet = 'mobilenet' in model_name.lower()
        if self.is_mobilenet:
            print("=> Cấu hình tự động: XỬ LÝ ẢNH MÀU RGB (Dành cho MobileNetV2)")
        else:
            print("=> Cấu hình tự động: XỬ LÝ ẢNH XÁM (Dành cho Custom CNN)")
        
        self.emotion_dict = {0: "Gian Du", 1: "Vui Ve", 2: "Binh Thuong", 3: "Buon", 4: "Ngac Nhien"}
        
        print("--- AI ĐÃ SẴN SÀNG (5 EMOTIONS) ---")

    def process_frame(self, frame):
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = self.face_cascade.detectMultiScale(gray, 1.3, 5)

        response_data = {"emotion": "KHONG CO KHACH", "color": "#7f8c8d", "has_face": False}

        if len(faces) > 0:
            faces = sorted(faces, key=lambda f: f[2] * f[3], reverse=True)
            (x, y, w, h) = faces[0]

            try:
                # KIỂM TRA ĐIỀU KIỆN ĐỂ CẮT ẢNH CHO ĐÚNG MÔ HÌNH
                if self.is_mobilenet:
                    # Cắt ảnh màu cho MobileNetV2
                    roi = frame[y:y+h, x:x+w]
                    roi = cv2.cvtColor(roi, cv2.COLOR_BGR2RGB)
                    reshape_size = (1, 48, 48, 3)
                else:
                    # Cắt ảnh xám cho Custom CNN
                    roi = gray[y:y+h, x:x+w]
                    reshape_size = (1, 48, 48, 1)
                
                # Tiền xử lý chung
                resized = cv2.resize(roi, (48, 48))
                normalized = resized / 255.0
                reshaped = np.reshape(normalized, reshape_size)

                # Dự đoán
                prediction = self.model.predict(reshaped, verbose=0)
                idx = int(np.argmax(prediction))
                emotion_label = self.emotion_dict[idx]

                # Gán màu
                colors = {1: "#06ffa5", 0: "#ff6b6b", 3: "#3498db", 4: "#f1c40f"}
                color_hex = colors.get(idx, "#00f5ff") # Default: Binh Thuong

                response_data = {"emotion": emotion_label, "color": color_hex, "has_face": True}
            except Exception as e:
                print(f" Lỗi dự đoán: {e}")

        return response_data