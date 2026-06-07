from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime

class ReviewCycleBase(BaseModel):
    name: str
    start_date: date
    end_date: date
    type: Optional[str] = 'quarterly'
    description: Optional[str] = None

class ReviewCycleCreate(ReviewCycleBase):
    pass

class ReviewCycleResponse(ReviewCycleBase):
    id: int
    progress: Optional[int] = 0
    status: Optional[str] = 'open'
    created_by: Optional[int] = None

    class Config:
        from_attributes = True

class PerformanceReviewBase(BaseModel):
    user_id: int
    cycle_id: int
    reviewer_id: Optional[int] = None
    self_score: Optional[int] = None
    manager_score: Optional[int] = None
    final_score: Optional[int] = None
    comments: Optional[str] = None
    self_comment: Optional[str] = None
    criteria_scores: Optional[dict] = {}
    ai_suggestion: Optional[str] = None
    status: Optional[str] = 'draft'

class PerformanceReviewCreate(PerformanceReviewBase):
    pass

class PerformanceReviewResponse(PerformanceReviewBase):
    id: int
    full_name: Optional[str] = None
    employee_code: Optional[str] = None
    department_name: Optional[str] = None
    created_at: datetime
    submitted_at: Optional[datetime] = None
    reviewed_at: Optional[datetime] = None

    class Config:
        from_attributes = True
