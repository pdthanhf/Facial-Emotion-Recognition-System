from pydantic import BaseModel

class UpdateEmotionData(BaseModel):
    emotion: str