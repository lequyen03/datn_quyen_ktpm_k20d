from pydantic import BaseModel
from typing import Optional

class AllowanceTypeRequest(BaseModel):
    name: str
    description: Optional[str] = None
    is_taxable: bool = True

class AllowanceTypeResponse(AllowanceTypeRequest):
    id: int

class PositionAllowanceItem(BaseModel):
    allowance_id: int
    amount: float

class PositionAllowanceResponse(PositionAllowanceItem):
    id: int
    position_id: int
    allowance_name: str

class SetPositionAllowancesRequest(BaseModel):
    allowances: list[PositionAllowanceItem]
