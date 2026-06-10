use chrono::Utc;
use sea_orm::*;

use crate::dto::{
    request_dto::{
        UpdateMedicalRequestDTO,
    },
    response_dto::{
        MedicalRequestResponseDTO,
    },
};
use crate::models::{
    medical_request::{
        ActiveModel as RequestActiveModel, Column as RequestColumn, Entity as MedicalRequest,
    },
};

pub async fn get_all_medical_requests(
    db: &DatabaseConnection,
) -> Result<Vec<MedicalRequestResponseDTO>, String> {
    let records = MedicalRequest::find()
        .order_by_desc(RequestColumn::CreatedAt)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch medical requests: {}", e))?;

    Ok(records
        .into_iter()
        .map(|r| MedicalRequestResponseDTO {
            request_id: r.request_id,
            passenger_id: r.passenger_id,
            description: r.description,
            urgency: r.urgency,
            status: r.status,
            notes: r.notes,
            created_at: r.created_at.to_rfc3339(),
            updated_at: r.updated_at.to_rfc3339(),
        })
        .collect())
}

pub async fn update_medical_request_status(
    db: &DatabaseConnection,
    data: UpdateMedicalRequestDTO,
) -> Result<MedicalRequestResponseDTO, String> {
    let model = MedicalRequest::find_by_id(data.request_id)
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?
        .ok_or_else(|| format!("Medical request {} not found", data.request_id))?;

    let mut active: RequestActiveModel = model.into();
    active.urgency = Set(data.urgency);
    active.status = Set(data.status);
    active.notes = Set(data.notes);
    active.updated_at = Set(Utc::now().fixed_offset());

    let updated = active
        .update(db)
        .await
        .map_err(|e| format!("Failed to update medical request: {}", e))?;

    Ok(MedicalRequestResponseDTO {
        request_id: updated.request_id,
        passenger_id: updated.passenger_id,
        description: updated.description,
        urgency: updated.urgency,
        status: updated.status,
        notes: updated.notes,
        created_at: updated.created_at.to_rfc3339(),
        updated_at: updated.updated_at.to_rfc3339(),
    })
}