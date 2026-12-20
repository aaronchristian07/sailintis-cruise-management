use chrono::Utc;
use sea_orm::*;

use crate::dto::{
    request_dto::{
        CreateMedicalIncidentLogDTO,
    },
    response_dto::{
        MedicalIncidentLogResponseDTO,
    },
};
use crate::models::{
    medical_incident_log::{ActiveModel as IncidentActiveModel, Entity as MedicalIncidentLog},
};

pub async fn log_medical_incident(
    db: &DatabaseConnection,
    data: CreateMedicalIncidentLogDTO,
) -> Result<MedicalIncidentLogResponseDTO, String> {
    let now = Utc::now().fixed_offset();

    let active = IncidentActiveModel {
        passenger_id: Set(data.passenger_id),
        logged_by_crew_id: Set(data.logged_by_crew_id),
        incident_title: Set(data.incident_title),
        assessment: Set(data.assessment),
        treatment: Set(data.treatment),
        response: Set(data.response),
        outcome: Set(data.outcome),
        follow_up_recommended: Set(data.follow_up_recommended),
        urgency: Set(data.urgency),
        occurred_at: Set(data.occurred_at),
        created_at: Set(now),
        ..Default::default()
    };

    let model = active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to log medical incident: {}", e))?;

    Ok(MedicalIncidentLogResponseDTO {
        log_id: model.log_id,
        passenger_id: model.passenger_id,
        logged_by_crew_id: model.logged_by_crew_id,
        incident_title: model.incident_title,
        assessment: model.assessment,
        treatment: model.treatment,
        response: model.response,
        outcome: model.outcome,
        follow_up_recommended: model.follow_up_recommended,
        urgency: model.urgency,
        occurred_at: model.occurred_at.to_rfc3339(),
        created_at: model.created_at.to_rfc3339(),
    })
}

pub async fn get_all_medical_incident_logs(
    db: &DatabaseConnection,
) -> Result<Vec<MedicalIncidentLogResponseDTO>, String> {
    use crate::models::medical_incident_log::Column as IncidentColumn;

    let records = MedicalIncidentLog::find()
        .order_by_desc(IncidentColumn::OccurredAt)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch incident logs: {}", e))?;

    Ok(records
        .into_iter()
        .map(|m| MedicalIncidentLogResponseDTO {
            log_id: m.log_id,
            passenger_id: m.passenger_id,
            logged_by_crew_id: m.logged_by_crew_id,
            incident_title: m.incident_title,
            assessment: m.assessment,
            treatment: m.treatment,
            response: m.response,
            outcome: m.outcome,
            follow_up_recommended: m.follow_up_recommended,
            urgency: m.urgency,
            occurred_at: m.occurred_at.to_rfc3339(),
            created_at: m.created_at.to_rfc3339(),
        })
        .collect())
}

pub async fn get_incident_logs_by_passenger(
    db: &DatabaseConnection,
    passenger_id: i32,
) -> Result<Vec<MedicalIncidentLogResponseDTO>, String> {
    use crate::models::medical_incident_log::Column as IncidentColumn;

    let records = MedicalIncidentLog::find()
        .filter(IncidentColumn::PassengerId.eq(passenger_id))
        .order_by_desc(IncidentColumn::OccurredAt)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch incidents for passenger: {}", e))?;

    Ok(records
        .into_iter()
        .map(|m| MedicalIncidentLogResponseDTO {
            log_id: m.log_id,
            passenger_id: m.passenger_id,
            logged_by_crew_id: m.logged_by_crew_id,
            incident_title: m.incident_title,
            assessment: m.assessment,
            treatment: m.treatment,
            response: m.response,
            outcome: m.outcome,
            follow_up_recommended: m.follow_up_recommended,
            urgency: m.urgency,
            occurred_at: m.occurred_at.to_rfc3339(),
            created_at: m.created_at.to_rfc3339(),
        })
        .collect())
}