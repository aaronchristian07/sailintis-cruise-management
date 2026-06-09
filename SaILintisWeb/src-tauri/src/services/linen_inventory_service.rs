use chrono::Utc;
use sea_orm::*;
use crate::dto::request_dto::{
    CreateLinenInventoryDTO, UpdateLinenInventoryDTO,
};
use crate::dto::response_dto::{LinenInventoryResponseDTO};
use crate::models::{
    linen_inventory::{
        ActiveModel as LinenActiveModel, Entity as LinenInventory,
        Column as LinenColumn,
    },
};

pub async fn get_all_linen_inventory(
    db: &DatabaseConnection,
) -> Result<Vec<LinenInventoryResponseDTO>, String> {
    let items = LinenInventory::find()
        .order_by_asc(LinenColumn::ItemName)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch linen inventory: {}", e))?;

    let result = items
        .into_iter()
        .map(|i| LinenInventoryResponseDTO {
            linen_id: i.linen_id,
            item_name: i.item_name,
            quantity: i.quantity,
            low_stock_threshold: i.low_stock_threshold,
            is_low_stock: i.quantity <= i.low_stock_threshold,
            updated_at: i.updated_at.to_rfc3339(),
        })
        .collect();
    Ok(result)
}

pub async fn create_linen_item(
    db: &DatabaseConnection,
    data: CreateLinenInventoryDTO,
) -> Result<(), String> {
    let active = LinenActiveModel {
        item_name: Set(data.item_name),
        quantity: Set(data.quantity),
        low_stock_threshold: Set(data.low_stock_threshold),
        updated_at: Set(Utc::now().fixed_offset()),
        ..Default::default()
    };
    active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to create linen item: {}", e))?;
    Ok(())
}

pub async fn update_linen_item(
    db: &DatabaseConnection,
    data: UpdateLinenInventoryDTO,
) -> Result<(), String> {
    let record = LinenInventory::find_by_id(data.linen_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Linen item {} not found", data.linen_id))?;

    let mut active: LinenActiveModel = record.into();
    active.item_name = Set(data.item_name);
    active.quantity = Set(data.quantity);
    active.low_stock_threshold = Set(data.low_stock_threshold);
    active.updated_at = Set(Utc::now().fixed_offset());

    active
        .update(db)
        .await
        .map_err(|e| format!("Failed to update linen item: {}", e))?;
    Ok(())
}

pub async fn delete_linen_item(
    db: &DatabaseConnection,
    linen_id: i32,
) -> Result<(), String> {
    let record = LinenInventory::find_by_id(linen_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Linen item {} not found", linen_id))?;

    record
        .delete(db)
        .await
        .map_err(|e| format!("Failed to delete linen item: {}", e))?;
    Ok(())
}
