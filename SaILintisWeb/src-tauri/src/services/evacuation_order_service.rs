use chrono::Utc;
use sea_orm::*;
use crate::{
    dto::{
        request_dto::{CreateEvacuationDTO, MakeAnnouncementDTO, UpdateEvacuationDTO},
        response_dto::EvacuationOrderResponseDTO,
    },
    models::evacuation_order::{
        ActiveModel as EvacuationActiveModel, Column as EvacuationColumn, Entity as EvacuationOrder
    }, services::operational_service::make_announcement
};

pub async fn get_all_evacuations(db: &DatabaseConnection) -> Result<Vec<EvacuationOrderResponseDTO>, String> {
    let orders = EvacuationOrder::find()
        .order_by_desc(EvacuationColumn::IssuedAt)
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    Ok(orders
        .into_iter()
        .map(|eo| EvacuationOrderResponseDTO {
            order_id: eo.order_id,
            reason: eo.reason,
            status: eo.status,
            authorized_by_crew_id: eo.authorized_by_crew_id,
            issued_at: eo.issued_at.to_string(),
            completed_at: eo.completed_at.map(|t| t.to_string()),
            notes: eo.notes,
        })
        .collect())
}

pub async fn authorize_evacuation(
    db: &DatabaseConnection,
    data: CreateEvacuationDTO,
) -> Result<(), String> {
    let active = EvacuationActiveModel {
        reason: Set(data.reason),
        status: Set("in_progress".to_string()),
        authorized_by_crew_id: Set(data.authorized_by_crew_id),
        issued_at: Set(Utc::now().into()),
        completed_at: Set(None),
        notes: Set(data.notes),
        ..Default::default()
    };

    let order = active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to issue evacuation order: {}", e))?;

    let announcement_dto = MakeAnnouncementDTO {
        message: order.reason,
        sent_by_crew_id: data.authorized_by_crew_id,
    };

    make_announcement(db, announcement_dto).await?;

    Ok(())
}

pub async fn update_evacuation_status(
    db: &DatabaseConnection,
    data: UpdateEvacuationDTO,
) -> Result<(), String> {
    let order = EvacuationOrder::find_by_id(data.order_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Evacuation order {} not found", data.order_id))?;

    let mut active: crate::models::evacuation_order::ActiveModel = order.into();
    active.status = Set(data.status);

    if data.mark_completed {
        active.completed_at = Set(Some(Utc::now().into()));
    }

    if let Some(notes) = data.notes {
        active.notes = Set(Some(notes));
    }

    active
        .update(db)
        .await
        .map_err(|e| format!("Failed to update evacuation status: {}", e))?;

    Ok(())
}
