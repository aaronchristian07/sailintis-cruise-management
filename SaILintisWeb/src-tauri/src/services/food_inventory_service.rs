use chrono::Utc;
use sea_orm::*;
use crate::dto::request_dto::{CreateFoodInventoryDTO, UpdateFoodInventoryDTO};
use crate::models::food_inventory::{
    ActiveModel as FoodInventoryActiveModel,
    Entity as FoodInventory,
    Model as FoodInventoryModel,
};

pub async fn get_all(db: &DatabaseConnection) -> Result<Vec<FoodInventoryModel>, String> {
    FoodInventory::find()
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch inventory: {}", e))
}

pub async fn create(
    db: &DatabaseConnection,
    data: CreateFoodInventoryDTO,
) -> Result<FoodInventoryModel, String> {
    let active = FoodInventoryActiveModel {
        name: Set(data.name),
        category: Set(data.category),
        quantity: Set(data.quantity),
        unit: Set(data.unit),
        min_threshold: Set(data.min_threshold),
        last_updated: Set(Utc::now().into()),
        ..Default::default()
    };
    active.insert(db).await.map_err(|e| format!("Failed to create inventory item: {}", e))
}

pub async fn update(
    db: &DatabaseConnection,
    data: UpdateFoodInventoryDTO,
) -> Result<(), String> {
    let record = FoodInventory::find_by_id(data.inventory_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Inventory item {} not found", data.inventory_id))?;

    let mut active: FoodInventoryActiveModel = record.into();
    active.name = Set(data.name);
    active.category = Set(data.category);
    active.quantity = Set(data.quantity);
    active.unit = Set(data.unit);
    active.min_threshold = Set(data.min_threshold);
    active.last_updated = Set(Utc::now().into());
    active.update(db).await.map_err(|e| format!("Failed to update: {}", e))?;
    Ok(())
}

pub async fn delete(db: &DatabaseConnection, inventory_id: i32) -> Result<(), String> {
    let record = FoodInventory::find_by_id(inventory_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Inventory item {} not found", inventory_id))?;

    record.delete(db).await.map_err(|e| format!("Failed to delete: {}", e))?;
    Ok(())
}
