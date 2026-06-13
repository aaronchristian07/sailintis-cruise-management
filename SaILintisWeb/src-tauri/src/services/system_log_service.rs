use chrono::Utc;
use sea_orm::*;

use crate::dto::response_dto::SystemLogResponseDTO;
use crate::models::system_logs::{ActiveModel as LogActiveModel, Entity as SystemLog};

pub async fn append_log(
    db: &DatabaseConnection,
    actor_name: &str,
    actor_role: &str,
    action: &str,
) -> Result<(), String> {
    let now = Utc::now().fixed_offset();
    let active = LogActiveModel {
        actor_name: Set(actor_name.to_string()),
        actor_role: Set(actor_role.to_string()),
        timestamp: Set(now),
        action: Set(action.to_string()),
        ..Default::default()
    };
    active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to write system log: {}", e))?;
    Ok(())
}

pub async fn get_all_logs(db: &DatabaseConnection) -> Result<Vec<SystemLogResponseDTO>, String> {
    let logs = SystemLog::find()
        .order_by_desc(crate::models::system_logs::Column::LogId)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch system logs: {}", e))?;

    let result = logs
        .into_iter()
        .map(|l| SystemLogResponseDTO {
            log_id: l.log_id,
            actor_name: l.actor_name,
            actor_role: l.actor_role,
            timestamp: l.timestamp.to_string(),
            action: l.action,
        })
        .collect();

    Ok(result)
}
