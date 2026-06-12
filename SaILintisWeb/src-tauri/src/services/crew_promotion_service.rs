use sea_orm::*;
use crate::dto::request_dto::{CreateCrewPromotionDTO, DecideCrewPromotionDTO};
use crate::dto::response_dto::CrewPromotionResponseDTO;
use crate::models::crew_promotions::{
    ActiveModel as PromotionActiveModel,
    Entity as CrewPromotion,
    Column as CrewPromotionColumn,
};

fn to_dto(m: crate::models::crew_promotions::Model) -> CrewPromotionResponseDTO {
    CrewPromotionResponseDTO {
        promotion_id: m.promotion_id,
        crew_member_id: m.crew_member_id,
        target_role_id: m.target_role_id,
        status: m.status,
    }
}

pub async fn propose_promotion(db: &DatabaseConnection, data: CreateCrewPromotionDTO) -> Result<CrewPromotionResponseDTO, String> {
    let active = PromotionActiveModel {
        crew_member_id: Set(data.crew_member_id),
        target_role_id: Set(data.target_role_id),
        status: Set("proposed".to_string()),
        ..Default::default()
    };
    let model = active.insert(db).await.map_err(|e| format!("Failed to propose promotion: {}", e))?;
    Ok(to_dto(model))
}

pub async fn get_all_promotions(db: &DatabaseConnection) -> Result<Vec<CrewPromotionResponseDTO>, String> {
    let rows = CrewPromotion::find()
        .order_by_desc(CrewPromotionColumn::PromotionId)
        .all(db).await
        .map_err(|e| format!("Failed to fetch promotions: {}", e))?;
    Ok(rows.into_iter().map(to_dto).collect())
}

pub async fn decide_promotion(db: &DatabaseConnection, data: DecideCrewPromotionDTO) -> Result<(), String> {
    let model = CrewPromotion::find_by_id(data.promotion_id)
        .one(db).await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Promotion {} not found", data.promotion_id))?;
    let mut active: PromotionActiveModel = model.into();
    active.status = Set(data.status);
    active.update(db).await.map_err(|e| format!("Failed to update promotion: {}", e))?;
    Ok(())
}
