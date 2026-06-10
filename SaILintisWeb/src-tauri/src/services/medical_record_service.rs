use sea_orm::*;

use crate::dto::{
    response_dto::{
        PassengerMedicalRecordResponseDTO,
    },
};
use crate::models::{
    passenger_medical_record::{Entity as PassengerMedicalRecord},
};

pub async fn get_passenger_medical_record(
    db: &DatabaseConnection,
    passenger_id: i32,
) -> Result<PassengerMedicalRecordResponseDTO, String> {
    use crate::models::passenger_medical_record::Column as RecordColumn;

    let model = PassengerMedicalRecord::find()
        .filter(RecordColumn::PassengerId.eq(passenger_id))
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?
        .ok_or_else(|| format!("No medical record found for passenger {}", passenger_id))?;

    Ok(PassengerMedicalRecordResponseDTO {
        record_id: model.record_id,
        passenger_id: model.passenger_id,
        known_conditions: model.known_conditions,
        current_medications: model.current_medications,
        allergies: model.allergies,
        emergency_contact: model.emergency_contact,
        notes: model.notes,
        updated_at: model.updated_at.to_rfc3339(),
    })
}