use chrono::Utc;
use sea_orm::*;
use crate::dto::request_dto::CreateRestockRequestDTO;
use crate::models::restock_request::{
    ActiveModel as RestockActiveModel,
    Entity as RestockRequest,
    Model as RestockRequestModel,
};

pub async fn get_all(db: &DatabaseConnection) -> Result<Vec<RestockRequestModel>, String> {
    RestockRequest::find()
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch restock requests: {}", e))
}

pub async fn create(
    db: &DatabaseConnection,
    data: CreateRestockRequestDTO,
) -> Result<RestockRequestModel, String> {
    let active = RestockActiveModel {
        inventory_id: Set(data.inventory_id),
        requested_quantity: Set(data.requested_quantity),
        status: Set("pending".to_string()),
        requested_at: Set(Utc::now().into()),
        requested_by_crew_id: Set(data.requested_by_crew_id),
        ..Default::default()
    };
    active.insert(db).await.map_err(|e| format!("Failed to create restock request: {}", e))
}
