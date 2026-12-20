use sea_orm::*;
use rust_decimal::Decimal;
use std::str::FromStr;
use crate::dto::request_dto::{CreateMenuItemDTO, UpdateMenuItemDTO};
use crate::models::restaurant_menu::{
    ActiveModel as MenuActiveModel,
    Column as MenuColumn,
    Entity as RestaurantMenu,
    Model as MenuModel,
};

pub async fn get_all(db: &DatabaseConnection, privilege: i32) -> Result<Vec<MenuModel>, String> {
    let mut query = RestaurantMenu::find();
    if privilege == 0 {
        query = query.filter(MenuColumn::IsVip.eq(false));
    }
    if privilege < 2 {
        query = query.filter(MenuColumn::IsAvailable.eq(true));
    }
    
    query.all(db).await.map_err(|e| format!("Failed to fetch menu: {}", e))
}

pub async fn create(db: &DatabaseConnection, data: CreateMenuItemDTO) -> Result<MenuModel, String> {
    let price_decimal = Decimal::from_str(&data.price.to_string())
        .map_err(|e| format!("Invalid price: {}", e))?;

    let active = MenuActiveModel {
        name: Set(data.name),
        description: Set(data.description),
        price: Set(price_decimal),
        category: Set(data.category),
        is_vip: Set(data.is_vip),
        is_available: Set(true),
        ..Default::default()
    };
    active.insert(db).await.map_err(|e| format!("Failed to create menu item: {}", e))
}

pub async fn update(db: &DatabaseConnection, data: UpdateMenuItemDTO) -> Result<(), String> {
    use rust_decimal::Decimal;
    use std::str::FromStr;

    let record = RestaurantMenu::find_by_id(data.menu_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Menu item {} not found", data.menu_id))?;

    let price_decimal = Decimal::from_str(&data.price.to_string())
        .map_err(|e| format!("Invalid price: {}", e))?;

    let mut active: MenuActiveModel = record.into();
    active.name = Set(data.name);
    active.description = Set(data.description);
    active.price = Set(price_decimal);
    active.category = Set(data.category);
    active.is_vip = Set(data.is_vip);
    active.is_available = Set(data.is_available);
    active.update(db).await.map_err(|e| format!("Failed to update menu item: {}", e))?;
    Ok(())
}

pub async fn delete(db: &DatabaseConnection, menu_id: i32) -> Result<(), String> {
    let record = RestaurantMenu::find_by_id(menu_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Menu item {} not found", menu_id))?;

    record.delete(db).await.map_err(|e| format!("Failed to delete: {}", e))?;
    Ok(())
}
