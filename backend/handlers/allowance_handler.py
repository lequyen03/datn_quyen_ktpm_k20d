from models import allowance_model
from schemas.allowance_schema import AllowanceTypeRequest, SetPositionAllowancesRequest

async def get_all_allowance_types_handler(search: str | None = None):
    return await allowance_model.get_all_allowance_types(search)

async def add_allowance_type_handler(data: AllowanceTypeRequest):
    return await allowance_model.add_allowance_type(data.name, data.description, data.is_taxable)

async def update_allowance_type_handler(at_id: int, data: AllowanceTypeRequest):
    return await allowance_model.update_allowance_type(at_id, data.name, data.description, data.is_taxable)

async def delete_allowance_type_handler(at_id: int):
    return await allowance_model.delete_allowance_type(at_id)

async def get_position_allowances_handler(position_id: int):
    return await allowance_model.get_position_allowances(position_id)

async def set_position_allowances_handler(position_id: int, data: SetPositionAllowancesRequest):
    # Convert Pydantic list to list of dicts for the model
    allowances_list = [item.model_dump() for item in data.allowances]
    return await allowance_model.set_position_allowances(position_id, allowances_list)
