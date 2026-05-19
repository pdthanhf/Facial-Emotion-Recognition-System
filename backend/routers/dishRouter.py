from fastapi import APIRouter, HTTPException
from database.mongoDatabase import dishes_collection
from models.dishModel import DishData
from bson import ObjectId

router = APIRouter(prefix="/api/dishes", tags=["Dishes"])

@router.get("")
async def get_dishes():
    dishes = await dishes_collection.find().to_list(100)
    return [{"id": str(d["_id"]), "name": d["name"]} for d in dishes]

@router.post("")
async def add_dish(dish: DishData):
    new_dish = await dishes_collection.insert_one({"name": dish.name})
    return {"success": True, "id": str(new_dish.inserted_id), "name": dish.name}

@router.delete("/{dish_id}")
async def delete_dish(dish_id: str):
    result = await dishes_collection.delete_one({"_id": ObjectId(dish_id)})
    if result.deleted_count == 1:
        return {"success": True, "message": "Đã xóa thành công"}
    raise HTTPException(status_code=404, detail="Không tìm thấy món ăn")