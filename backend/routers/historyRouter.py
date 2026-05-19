from fastapi import APIRouter, HTTPException
from database.mongoDatabase import logs_collection
from bson import ObjectId

router = APIRouter(prefix="/api/history", tags=["History"])

@router.get("/logs")
async def get_history_logs():
    logs = await logs_collection.find().sort("timestamp", -1).limit(200).to_list(200)
    # Đã bổ sung thêm trường "url" để Frontend có link hiển thị ảnh
    return [{"id": str(l["_id"]), "time": l["time"], "date": l["date"], "emotion": l["emotion"], "dish": l["dish"], "type": l.get("status", "auto"), "url": l.get("evidence_url", "")} for l in logs]

@router.get("/images")
async def get_history_images():
    logs = await logs_collection.find({"status": "approved_for_train"}).sort("timestamp", -1).to_list(100)
    return [{"id": str(l["_id"]), "time": l["time"], "date": l["date"], "emotion": l["emotion"], "dish": l["dish"], "url": l["evidence_url"]} for l in logs]

@router.delete("/{log_id}")
async def delete_history_item(log_id: str):
    result = await logs_collection.delete_one({"_id": ObjectId(log_id)})
    if result.deleted_count == 1:
        return {"success": True, "message": "Đã xóa dữ liệu thành công"}
    raise HTTPException(status_code=404, detail="Không tìm thấy dữ liệu")