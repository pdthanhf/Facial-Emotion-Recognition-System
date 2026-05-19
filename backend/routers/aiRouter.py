from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks
import cv2
import numpy as np
from datetime import datetime
from services.aiService import ai_engine
from services.cloudinaryService import upload_image_to_cloud
from database.mongoDatabase import logs_collection

router = APIRouter(prefix="/api", tags=["AI & Logs"])

@router.post("/predict")
async def predict(file: UploadFile = File(...)):
    # Kiểm tra ai_engine trước khi dùng
    if ai_engine is None:
        raise HTTPException(
            status_code=503, 
            detail="AI engine chưa khởi tạo. Kiểm tra log server để biết nguyên nhân."
        )
    
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    # Kiểm tra frame có decode được không
    if frame is None:
        raise HTTPException(status_code=400, detail="Không thể đọc ảnh, file có thể bị lỗi.")
    
    return ai_engine.process_frame(frame)


async def upload_and_update(log_id, contents):
    try:
        image_url = upload_image_to_cloud(contents)
        await logs_collection.update_one(
            {"_id": log_id},
            {"$set": {"evidence_url": image_url, "status": "pending"}}
        )
        print(f"Upload xong, đã cập nhật MongoDB: {image_url}")
    except Exception as e:
        print(f"Upload nền thất bại: {e}")
        await logs_collection.update_one(
            {"_id": log_id},
            {"$set": {"status": "upload_failed"}}
        )

@router.post("/log")
async def save_log(
    background_tasks: BackgroundTasks,
    emotion: str = Form(...), 
    dish: str = Form(...), 
    image: UploadFile = File(None)
):
    log_entry = {
        "timestamp": datetime.now(),
        "date": datetime.now().strftime("%d/%m/%Y"),
        "time": datetime.now().strftime("%H:%M:%S"),
        "dish": dish,
        "emotion": emotion,
        "evidence_url": "",
        "status": "uploading" if image else "auto"
    }
    
    result = await logs_collection.insert_one(log_entry)
    
    if image:
        contents = await image.read()
        background_tasks.add_task(upload_and_update, result.inserted_id, contents)
    
    return {"status": "success", "message": "Đã nhận ảnh, đang upload nền..."}