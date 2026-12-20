use chrono::Utc;
use sea_orm::*;

use crate::dto::{
    request_dto::{
        IssueMedicalClearanceDTO,
    },
    response_dto::{
        MedicalClearanceResponseDTO,
    },
};
use crate::models::{
    medical_clearance::{ActiveModel as ClearanceActiveModel, Entity as MedicalClearance},
};

pub async fn issue_medical_clearance(
    db: &DatabaseConnection,
    data: IssueMedicalClearanceDTO,
) -> Result<MedicalClearanceResponseDTO, String> {
    let now = Utc::now().fixed_offset();

    let active = ClearanceActiveModel {
        passenger_id: Set(data.passenger_id),
        issued_by_crew_id: Set(data.issued_by_crew_id),
        incident_log_id: Set(data.incident_log_id),
        clearance_type: Set(data.clearance_type),
        assessment: Set(data.assessment),
        issued_at: Set(now),
        ..Default::default()
    };

    let model = active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to issue medical clearance: {}", e))?;

    Ok(MedicalClearanceResponseDTO {
        clearance_id: model.clearance_id,
        passenger_id: model.passenger_id,
        issued_by_crew_id: model.issued_by_crew_id,
        incident_log_id: model.incident_log_id,
        clearance_type: model.clearance_type,
        assessment: model.assessment,
        issued_at: model.issued_at.to_rfc3339(),
    })
}

pub async fn get_clearances_by_passenger(
    db: &DatabaseConnection,
    passenger_id: i32,
) -> Result<Vec<MedicalClearanceResponseDTO>, String> {
    use crate::models::medical_clearance::Column as ClearanceColumn;

    let records = MedicalClearance::find()
        .filter(ClearanceColumn::PassengerId.eq(passenger_id))
        .order_by_desc(ClearanceColumn::IssuedAt)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch clearances: {}", e))?;

    Ok(records
        .into_iter()
        .map(|c| MedicalClearanceResponseDTO {
            clearance_id: c.clearance_id,
            passenger_id: c.passenger_id,
            issued_by_crew_id: c.issued_by_crew_id,
            incident_log_id: c.incident_log_id,
            clearance_type: c.clearance_type,
            assessment: c.assessment,
            issued_at: c.issued_at.to_rfc3339(),
        })
        .collect())
}