use chrono::Utc;
use sea_orm::*;

use crate::dto::{
    request_dto::{CreateMedicineStockDTO, UpdateMedicineStockDTO},
    response_dto::MedicineStockResponseDTO,
};
use crate::models::medicine_stock::{
    ActiveModel as MedicineActiveModel, Column as MedicineColumn, Entity as MedicineStock,
};

pub async fn create_medicine(
    db: &DatabaseConnection,
    data: CreateMedicineStockDTO,
) -> Result<MedicineStockResponseDTO, String> {
    let now = Utc::now().fixed_offset();

    let active = MedicineActiveModel {
        name: Set(data.name),
        description: Set(data.description),
        category: Set(data.category),
        quantity: Set(data.quantity),
        unit: Set(data.unit),
        expiry_date: Set(data.expiry_date),
        low_stock_threshold: Set(data.low_stock_threshold),
        created_at: Set(now),
        updated_at: Set(now),
        ..Default::default()
    };

    let model = active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to create medicine: {}", e))?;

    Ok(map_to_medicine_dto(model))
}

pub async fn get_all_medicines(
    db: &DatabaseConnection,
) -> Result<Vec<MedicineStockResponseDTO>, String> {
    let records = MedicineStock::find()
        .order_by_asc(MedicineColumn::Name)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch medicines: {}", e))?;

    Ok(records.into_iter().map(map_to_medicine_dto).collect())
}

pub async fn get_medicine_by_id(
    db: &DatabaseConnection,
    medicine_id: i32,
) -> Result<MedicineStockResponseDTO, String> {
    let model = MedicineStock::find_by_id(medicine_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Medicine {} not found", medicine_id))?;

    Ok(map_to_medicine_dto(model))
}

pub async fn update_medicine(
    db: &DatabaseConnection,
    data: UpdateMedicineStockDTO,
) -> Result<MedicineStockResponseDTO, String> {
    let model = MedicineStock::find_by_id(data.medicine_id)
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?
        .ok_or_else(|| format!("Medicine {} not found", data.medicine_id))?;

    let mut active: MedicineActiveModel = model.into();
    active.name = Set(data.name);
    active.description = Set(data.description);
    active.category = Set(data.category);
    active.quantity = Set(data.quantity);
    active.unit = Set(data.unit);
    active.expiry_date = Set(data.expiry_date);
    active.low_stock_threshold = Set(data.low_stock_threshold);
    active.updated_at = Set(Utc::now().fixed_offset());

    let updated = active
        .update(db)
        .await
        .map_err(|e| format!("Failed to update medicine: {}", e))?;

    Ok(map_to_medicine_dto(updated))
}

pub async fn delete_medicine(db: &DatabaseConnection, medicine_id: i32) -> Result<(), String> {
    let model = MedicineStock::find_by_id(medicine_id)
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?
        .ok_or_else(|| format!("Medicine {} not found", medicine_id))?;

    model
        .delete(db)
        .await
        .map_err(|e| format!("Failed to delete medicine: {}", e))?;

    Ok(())
}

// ─── Internal mapper ──────────────────────────────────────────────────────────

fn map_to_medicine_dto(
    m: crate::models::medicine_stock::Model,
) -> MedicineStockResponseDTO {
    let today = Utc::now().date_naive();
    let is_expired = m.expiry_date <= today;
    let is_low_stock = m.quantity <= m.low_stock_threshold;

    MedicineStockResponseDTO {
        medicine_id: m.medicine_id,
        name: m.name,
        description: m.description,
        category: m.category,
        quantity: m.quantity,
        unit: m.unit,
        expiry_date: m.expiry_date.to_string(),
        low_stock_threshold: m.low_stock_threshold,
        is_low_stock,
        is_expired,
        created_at: m.created_at.to_rfc3339(),
        updated_at: m.updated_at.to_rfc3339(),
    }
}
