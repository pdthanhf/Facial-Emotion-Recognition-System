# services/aiService.py
import traceback
from engine.emotionRecognizer import EmotionRecognizer

try:
    ai_engine = EmotionRecognizer()
    print(" AI engine khởi tạo thành công")
except Exception as e:
    print(f" Lỗi khởi tạo AI engine: {e}")
    traceback.print_exc()  # <-- Dòng này sẽ cho thấy lỗi thật sự
    ai_engine = None