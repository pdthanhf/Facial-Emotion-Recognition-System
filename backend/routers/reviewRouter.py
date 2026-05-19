from fastapi import APIRouter, HTTPException
from database.mongoDatabase import logs_collection
from models.emotionModel import UpdateEmotionData
from bson import ObjectId

router = APIRouter(prefix="/api/review", tags=["Review Data"])

@router.get("")
async def get_pending_reviews():
    logs = await logs_collection.find({"status": "pending"}).sort("timestamp", -1).to_list(100)
    return [{"id": str(l["_id"]), "emotion": l["emotion"], "url": l["evidence_url"], "dish": l["dish"], "time": l["time"]} for l in logs]

@router.put("/{log_id}")
async def approve_review(log_id: str, data: UpdateEmotionData):
    result = await logs_collection.update_one(
        {"_id": ObjectId(log_id)},
        {"$set": {"emotion": data.emotion, "status": "approved_for_train"}}
    )
    if result.modified_count == 1:
        return {"success": True, "message": "Đã duyệt ảnh để huấn luyện"}
    raise HTTPException(status_code=400, detail="Lỗi khi duyệt ảnh")

@router.delete("/{log_id}")
async def delete_review(log_id: str):
    """Xóa bỏ hoàn toàn một ảnh không đủ tiêu chuẩn duyệt"""
    result = await logs_collection.delete_one({"_id": ObjectId(log_id)})
    if result.deleted_count == 1:
        return {"success": True, "message": "Đã xóa ảnh thành công"}
    raise HTTPException(status_code=404, detail="Không tìm thấy dữ liệu")