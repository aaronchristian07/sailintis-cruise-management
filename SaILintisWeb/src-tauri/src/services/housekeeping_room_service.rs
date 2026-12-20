use chrono::Utc;
use sea_orm::*;
use crate::dto::request_dto::{
    UpdateRoomStatusDTO
};
use crate::dto::response_dto::{
    RoomStatusResponseDTO
};
use crate::models::{
    room_status::{
        ActiveModel as RoomStatusActiveModel, Entity as RoomStatus,
        Column as RoomStatusColumn,
    }
};

pub async fn get_all_room_statuses(
    db: &DatabaseConnection,
) -> Result<Vec<RoomStatusResponseDTO>, String> {
    let rooms = RoomStatus::find()
        .order_by_asc(RoomStatusColumn::CabinNumber)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch room statuses: {}", e))?;

    let result = rooms
        .into_iter()
        .map(|r| RoomStatusResponseDTO {
            room_status_id: r.room_status_id,
            cabin_number: r.cabin_number,
            status: r.status,
            assigned_crew_id: r.assigned_crew_id,
            updated_at: r.updated_at.to_rfc3339(),
        })
        .collect();
    Ok(result)
}

pub async fn update_room_status(
    db: &DatabaseConnection,
    data: UpdateRoomStatusDTO,
) -> Result<(), String> {
    let existing = RoomStatus::find()
        .filter(RoomStatusColumn::CabinNumber.eq(&data.cabin_number))
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    match existing {
        Some(record) => {
            let mut active: RoomStatusActiveModel = record.into();
            active.status = Set(data.status);
            active.assigned_crew_id = Set(data.assigned_crew_id);
            active.updated_at = Set(Utc::now().fixed_offset());
            active
                .update(db)
                .await
                .map_err(|e| format!("Failed to update room status: {}", e))?;
        }
        None => {
            let active = RoomStatusActiveModel {
                cabin_number: Set(data.cabin_number),
                status: Set(data.status),
                assigned_crew_id: Set(data.assigned_crew_id),
                updated_at: Set(Utc::now().fixed_offset()),
                ..Default::default()
            };
            active
                .insert(db)
                .await
                .map_err(|e| format!("Failed to insert room status: {}", e))?;
        }
    }
    Ok(())
}