use chrono::Utc;
use sea_orm::*;
use crate::dto::request_dto:: {
    CreateBroadcastDTO, TriggerSafetyAlertDTO
};
use crate::dto::response_dto::{
    SafetyAlertResponseDTO, EventCaseLogDTO,
};
use crate::models::{
    safety_alerts::{Model as AlertModel, ActiveModel as AlertActiveModel, Entity as SafetyAlert},
    safety_inspection_reports::{Entity as InspectionReport, Column as ReportColumn},
};
use crate::services::emergency_broadcast_service::create_broadcast;

fn map_alert(a: crate::models::safety_alerts::Model) -> SafetyAlertResponseDTO {
    SafetyAlertResponseDTO {
        alert_id: a.alert_id,
        alert_type: a.alert_type,
        scope: a.scope,
        zone: a.zone,
        description: a.description,
        triggered_by: a.triggered_by,
        triggered_at: a.triggered_at.to_string(),
    }
}

pub async fn trigger_alert(
    db: &DatabaseConnection,
    data: TriggerSafetyAlertDTO,
// ) -> Result<SafetyAlertResponseDTO, String> {
) -> Result<AlertModel, String> {
    let active = AlertActiveModel {
        alert_type: Set(data.alert_type),
        scope: Set(data.scope),
        zone: Set(data.zone),
        description: Set(data.description),
        triggered_by: Set(data.triggered_by),
        triggered_at: Set(Utc::now().fixed_offset()),
        ..Default::default()
    };

    let alert = active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to trigger alert: {}", e))?;

    // Ok(map_alert(alert))
    Ok(alert)
}

pub async fn trigger_safety_alert_and_broadcast(
    db: &DatabaseConnection,
    data: TriggerSafetyAlertDTO,
// ) -> Result<SafetyAlertResponseDTO, String> {
) -> Result<AlertModel, String> {
    let alert = trigger_alert(db, data).await?;
    
    let broadcast_dto = CreateBroadcastDTO::from(&alert);
    let broadcast = create_broadcast(db, broadcast_dto).await?;

    Ok(alert)
}

pub async fn get_all_alerts(
    db: &DatabaseConnection,
) -> Result<Vec<SafetyAlertResponseDTO>, String> {
    let alerts = SafetyAlert::find()
        .order_by_desc(crate::models::safety_alerts::Column::TriggeredAt)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch alerts: {}", e))?;

    Ok(alerts.into_iter().map(map_alert).collect())
}

pub async fn get_event_case_logs(
    db: &DatabaseConnection,
) -> Result<Vec<EventCaseLogDTO>, String> {
    let reports = InspectionReport::find()
        .order_by_desc(ReportColumn::InspectionDate)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch inspection reports: {}", e))?;

    let alerts = SafetyAlert::find()
        .order_by_desc(crate::models::safety_alerts::Column::TriggeredAt)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch alerts: {}", e))?;

    let mut logs: Vec<EventCaseLogDTO> = Vec::new();

    for r in reports {
        logs.push(EventCaseLogDTO {
            source: "inspection".to_string(),
            reference_id: r.report_id,
            event_type: r.item_inspected.clone(),
            description: format!(
                "{} at {} — {}{}",
                r.item_inspected,
                r.location,
                r.result,
                r.corrective_action
                    .as_deref()
                    .map(|ca| format!(". Action: {}", ca))
                    .unwrap_or_default()
            ),
            date: r.inspection_date.to_string(),
            status: Some(if r.signed_off {
                format!("{} / signed-off", r.result)
            } else {
                format!("{} / pending sign-off", r.result)
            }),
        });
    }

    for a in alerts {
        let scope_label = match a.scope.as_str() {
            "zone" => format!("zone:{}", a.zone.as_deref().unwrap_or("unknown")),
            _ => "ship-wide".to_string(),
        };
        logs.push(EventCaseLogDTO {
            source: "alert".to_string(),
            reference_id: a.alert_id,
            event_type: a.alert_type.clone(),
            description: a.description.clone(),
            date: a.triggered_at.to_string(),
            status: Some(scope_label),
        });
    }

    logs.sort_by(|a, b| b.date.cmp(&a.date));

    Ok(logs)
}
