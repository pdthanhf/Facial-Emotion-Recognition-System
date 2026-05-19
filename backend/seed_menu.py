import asyncio
import os
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

# Nạp file .env để lấy địa chỉ kết nối Database
load_dotenv()

async def seed_menu():
    print(" Đang kết nối đến cơ sở dữ liệu MongoDB...")
    MONGO_URI = os.getenv("MONGO_URI")
    
    if not MONGO_URI:
        print(" LỖI: Không tìm thấy địa chỉ MONGO_URI trong file .env!")
        return

    # Kết nối đến DB
    client = AsyncIOMotorClient(MONGO_URI)
    db = client.NhaHangDB
    dishes_collection = db.DanhSachMonAn

    # Danh sách thực đơn 5 sao CỰC KHỦNG
    luxury_dishes = [
        # --- MÓN KHAI VỊ (APPETIZERS) ---
        {"name": "Súp Bào Ngư Vi Cá Thượng Hạng"},
        {"name": "Trứng Cá Tầm Beluga Caviar & Bánh Blini"},
        {"name": "Gan Ngỗng Pháp (Foie Gras) Áp Chảo"},
        {"name": "Sò Điệp Hokkaido Áp Chảo Sốt Bơ Chanh"},
        {"name": "Salad Ức Vịt Xông Khói Sốt Cam Tươi"},
        {"name": "Hàu Pháp Gillardeau Ăn Sống Vắt Chanh"},

        # --- MÓN CHÍNH: BÍT TẾT & THỊT (MAIN COURSE - MEAT) ---
        {"name": "Bò Wagyu A5 Nhật Bản Dát Vàng 24k"},
        {"name": "Thăn Nội Bò Kobe Nướng Đá Núi Lửa"},
        {"name": "Bò Dry-Aged (Ủ Khô) 45 Ngày Sốt Tiêu Đen"},
        {"name": "Sườn Cừu Úc Nướng Thảo Mộc Xứ Wales"},
        {"name": "Heo Iberico Tây Ban Nha Nướng Than Hồng"},

        # --- MÓN CHÍNH: HẢI SẢN (MAIN COURSE - SEAFOOD) ---
        {"name": "Tôm Hùm Alaska Nướng Phô Mai Nấm Truffle"},
        {"name": "Cua Hoàng Đế (King Crab) Hấp Rượu Vang"},
        {"name": "Cá Tuyết Nam Cực Áp Chảo Sốt Teriyaki"},
        {"name": "Mực Nang Khổng Lồ Nướng Sa Tế Cần Thơ"},
        {"name": "Tôm Tích Thái Bình Dương Rang Muối Hong Kong"},

        # --- ẨM THỰC CHÂU Á TINH HOA (ASIAN SIGNATURE) ---
        {"name": "Vịt Quay Bắc Kinh Thượng Hạng (Nguyên Con)"},
        {"name": "Heo Sữa Quay Kiểu Ma Cao Da Giòn"},
        {"name": "Cơm Chiên Hải Sản Bọc Lá Sen Dát Vàng"},
        {"name": "Phở Bò Kobe Sâm Ngọc Linh Đặc Biệt"},

        # --- TRÁNG MIỆNG & ĐỒ UỐNG (DESSERTS & DRINKS) ---
        {"name": "Tổ Yến Chưng Đường Phèn Táo Đỏ"},
        {"name": "Bánh Macaron Trân Châu Pháp Dát Vàng"},
        {"name": "Kem Gelato Vanilla Madagascar & Vàng Lá"},
        {"name": "Rượu Vang Đỏ Chateau Margaux (Chai)"},
        {"name": "Rượu Champagne Dom Perignon (Chai)"}
    ]

    # Xóa sạch các món cũ đang bị rác
    print(" Đang dọn dẹp thực đơn cũ...")
    await dishes_collection.delete_many({})

    # Bơm danh sách mới vào
    print(" Đang nạp Đại Tiệc 5 Sao vào hệ thống...")
    await dishes_collection.insert_many(luxury_dishes)

    print(f" THÀNH CÔNG! Đã cập nhật {len(luxury_dishes)} món ăn siêu sang vào MongoDB.")

if __name__ == "__main__":
    # Chạy hàm bất đồng bộ
    asyncio.run(seed_menu())