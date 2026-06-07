from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class ChatMessage(BaseModel):
    role: str # 'user' or 'assistant'
    content: str

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = []

class PerformanceSuggestRequest(BaseModel):
    employee_name: str
    scores: Dict[str, int]
    attendance_stats: Optional[Dict[str, Any]] = None
    role: Optional[str] = "manager" # manager or self

class PerformanceInsightRequest(BaseModel):
    cycle_name: str
    reviews_summary: List[Dict[str, Any]]
