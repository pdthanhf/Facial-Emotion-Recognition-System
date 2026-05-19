from motor.motor_asyncio import AsyncIOMotorClient
from core.appConfig import MONGO_URI

# Khởi tạo kết nối
client = AsyncIOMotorClient(MONGO_URI)
db = client.NhaHangDB

# Export các collection để dùng ở các Router
logs_collection = db.NhatKyCamXuc
dishes_collection = db.DanhSachMonAn