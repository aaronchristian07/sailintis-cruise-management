use chrono::Utc;
use sea_orm::*;
use crate::{
    dto::{
        request_dto::{AuthorizeBroadcastDTO, CreateBroadcastDTO, MakeAnnouncementDTO},
        response_dto::EmergencyBroadcastResponseDTO,
    },
    models:: {
        emergency_broadcast::{ActiveModel as BroadcastActiveModel, Column as BroadcastColumn, Entity as EmergencyBroadcast, Model as BroadcastModel},
        safety_alerts
    },
    services::operational_service::make_announcement,
};

pub async fn get_all_broadcasts(db: &DatabaseConnection) -> Result<Vec<EmergencyBroadcastResponseDTO>, String> {
    let broadcasts = EmergencyBroadcast::find()
        .order_by_desc(BroadcastColumn::CreatedAt)
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    Ok(broadcasts
        .into_iter()
        .map(|b| EmergencyBroadcastResponseDTO {
            broadcast_id: b.broadcast_id,
            title: b.title,
            message: b.message,
            broadcast_type: b.broadcast_type,
            status: b.status,
            authorized_by_crew_id: b.authorized_by_crew_id,
            authorized_at: b.authorized_at.map(|t| t.to_string()),
            created_by_crew_id: b.created_by_crew_id,
            created_at: b.created_at.to_string(),
        })
        .collect())
}

pub async fn create_broadcast(
    db: &DatabaseConnection,
    data: CreateBroadcastDTO,
) -> Result<BroadcastModel, String> {
    let active = BroadcastActiveModel {
        title: Set(data.title),
        message: Set(data.message),
        broadcast_type: Set(data.broadcast_type),
        status: Set("draft".to_string()),
        authorized_by_crew_id: Set(None),
        authorized_at: Set(None),
        created_by_crew_id: Set(data.created_by_crew_id),
        created_at: Set(Utc::now().into()),
        ..Default::default()
    };

    active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to create broadcast: {}", e))
}

impl From<&safety_alerts::Model> for CreateBroadcastDTO {
    fn from(alert: &safety_alerts::Model) -> Self {
        let location = match &alert.zone {
            Some(z) => format!("Zone: {}", z),
            None => format!("Scope: {}", alert.scope),
        };

        Self {
            title: format!("EMERGENCY ALERT: {}", alert.alert_type.to_uppercase()),
            message: format!("{}. Location: {}", alert.description, location),
            broadcast_type: "emergency".to_string(),
            created_by_crew_id: alert.triggered_by,
        }
    }
}

pub async fn authorize_broadcast(
    db: &DatabaseConnection,
    data: AuthorizeBroadcastDTO,
) -> Result<(), String> {
    let broadcast = EmergencyBroadcast::find_by_id(data.broadcast_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Broadcast {} not found", data.broadcast_id))?;

    if broadcast.status != "draft" {
        return Err("Only draft broadcasts can be authorized".to_string());
    }

    let mut active: crate::models::emergency_broadcast::ActiveModel = broadcast.clone().into();
    active.status = Set("authorized".to_string());
    active.authorized_by_crew_id = Set(Some(data.authorized_by_crew_id));
    active.authorized_at = Set(Some(Utc::now().into()));

    active
        .update(db)
        .await
        .map_err(|e| format!("Failed to authorize broadcast: {}", e))?;

    let announcement_dto = MakeAnnouncementDTO {
        message: broadcast.message,
        sent_by_crew_id: data.authorized_by_crew_id,
    };

    make_announcement(db, announcement_dto).await?;

    Ok(())
}
