use sea_orm::*;
use crate::dto::request_dto::{CreateStaffContractDTO, UpdateStaffContractDTO};
use crate::dto::response_dto::StaffContractResponseDTO;
use crate::models::staff_contracts::{
    ActiveModel as ContractActiveModel,
    Entity as StaffContract,
    Column as StaffContractColumn,
};

fn to_dto(m: crate::models::staff_contracts::Model) -> StaffContractResponseDTO {
    StaffContractResponseDTO {
        contract_id: m.contract_id,
        crew_member_id: m.crew_member_id,
        contract_type: m.contract_type,
        rank: m.rank,
        start_date: m.start_date.to_string(),
        end_date: m.end_date.to_string(),
        assigned_voyage_id: m.assigned_voyage_id
    }
}

pub async fn create_contract(db: &DatabaseConnection, data: CreateStaffContractDTO) -> Result<StaffContractResponseDTO, String> {
    let active = ContractActiveModel {
        crew_member_id: Set(data.crew_member_id),
        contract_type: Set(data.contract_type),
        rank: Set(data.rank),
        start_date: Set(data.start_date),
        end_date: Set(data.end_date),
        assigned_voyage_id: Set(data.assigned_voyage_id),
        ..Default::default()
    };
    let model = active.insert(db).await.map_err(|e| format!("Failed to create contract: {}", e))?;
    Ok(to_dto(model))
}

pub async fn get_all_contracts(db: &DatabaseConnection) -> Result<Vec<StaffContractResponseDTO>, String> {
    let rows = StaffContract::find()
        .order_by_desc(StaffContractColumn::ContractId)
        .all(db).await
        .map_err(|e| format!("Failed to fetch contracts: {}", e))?;
    Ok(rows.into_iter().map(to_dto).collect())
}

pub async fn get_contracts_by_crew(db: &DatabaseConnection, crew_member_id: i32) -> Result<Vec<StaffContractResponseDTO>, String> {
    let rows = StaffContract::find()
        .filter(StaffContractColumn::CrewMemberId.eq(crew_member_id))
        .all(db).await
        .map_err(|e| format!("Failed to fetch contracts for crew: {}", e))?;
    Ok(rows.into_iter().map(to_dto).collect())
}

pub async fn update_contract(db: &DatabaseConnection, data: UpdateStaffContractDTO) -> Result<(), String> {
    let model = StaffContract::find_by_id(data.contract_id)
        .one(db).await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Contract {} not found", data.contract_id))?;
    let mut active: ContractActiveModel = model.into();
    active.contract_type = Set(data.contract_type);
    active.rank = Set(data.rank);
    active.start_date = Set(data.start_date);
    active.end_date = Set(data.end_date);
    active.assigned_voyage_id = Set(data.assigned_voyage_id);
    active.update(db).await.map_err(|e| format!("Failed to update contract: {}", e))?;
    Ok(())
}

pub async fn delete_contract(db: &DatabaseConnection, contract_id: i32) -> Result<(), String> {
    let model = StaffContract::find_by_id(contract_id)
        .one(db).await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Contract {} not found", contract_id))?;
    model.delete(db).await.map_err(|e| format!("Failed to delete contract: {}", e))?;
    Ok(())
}
