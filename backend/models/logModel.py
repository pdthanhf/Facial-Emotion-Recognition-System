from pydantic import BaseModel
from typing import Optional

class LogEntry(BaseModel):
    emotion: str
    dish: str
    evidence_url: Optional[str] = ""