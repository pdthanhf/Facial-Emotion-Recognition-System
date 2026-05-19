from fastapi import APIRouter
from database.mongoDatabase import logs_collection

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("")
async def get_dashboard_stats():
    # 1. Gom nhóm và đếm số lượng từng Cảm xúc
    pipeline = [
        {"$group": {"_id": {"$toUpper": "$emotion"}, "count": {"$sum": 1}}}
    ]
    stats = await logs_collection.aggregate(pipeline).to_list(None)
    
    # Chuyển đổi dữ liệu thành Dictionary: {"VUI VE": 10, "BUON": 5, ...}
    emotion_counts = {s["_id"]: s["count"] for s in stats if s["_id"]}
    
    # 2. Tính Tổng số lượt nhận diện
    total_logs = sum(emotion_counts.values())

    # 3. Tính Tỷ lệ Hài Lòng thực tế
    positive_emotions = ["VUI VE", "BINH THUONG", "NGAC NHIEN"]
    satisfied_count = sum(count for emo, count in emotion_counts.items() if emo in positive_emotions)
    satisfaction_rate = round((satisfied_count / total_logs) * 100) if total_logs > 0 else 0

    # 4. Tìm Món ăn được quét nhiều nhất
    dish_pipeline = [
        {"$group": {"_id": "$dish", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 1}
    ]
    dish_results = await logs_collection.aggregate(dish_pipeline).to_list(None)
    top_dish = dish_results[0]["_id"] if dish_results and dish_results[0]["_id"] else "Chưa có dữ liệu"

    # Trả về TOÀN BỘ dữ liệu cho Frontend đắp vào giao diện
    return {
        "success": True,
        "total_logs": total_logs,
        "satisfaction_rate": satisfaction_rate,
        "top_dish": top_dish,
        "emotions": emotion_counts
    }