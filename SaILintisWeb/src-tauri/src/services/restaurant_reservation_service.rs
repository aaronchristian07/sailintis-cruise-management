use crate::dto::request_dto::{CreateReservationDTO, UpdateReservationStatusDTO};
use crate::dto::response_dto::{ReservationWithTablesDTO, TableSummaryDTO, TableWithStatusDTO};
use crate::models::voyage_passengers::{
    Column as VoyagePassengersColumn, Entity as VoyagePassengers,
};
use crate::models::{
    reservation_table::{
        ActiveModel as ResTableActiveModel, Column as ResTableColumn, Entity as ReservationTable,
    },
    restaurant_reservation::{
        ActiveModel as ReservationActiveModel, Column as ReservationColumn,
        Entity as RestaurantReservation,
    },
    restaurant_table::{Column as TableColumn, Entity as RestaurantTable},
};
use chrono::Utc;
use sea_orm::*;

pub async fn get_tables_with_status(
    db: &DatabaseConnection,
    date: chrono::NaiveDate,
    time_slot: chrono::NaiveTime,
    location: &str,
) -> Result<Vec<TableWithStatusDTO>, String> {
    let all_tables = RestaurantTable::find()
        .filter(TableColumn::Location.eq(location))
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch tables: {}", e))?;

    let conflicting_reservations = RestaurantReservation::find()
        .filter(ReservationColumn::ReservationDate.eq(date))
        .filter(ReservationColumn::TimeSlot.eq(time_slot))
        .filter(ReservationColumn::Location.eq(location))
        .filter(ReservationColumn::Status.ne("rejected"))
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch conflicting reservations: {}", e))?;

    let booked_table_ids: Vec<i32> = if conflicting_reservations.is_empty() {
        vec![]
    } else {
        let res_ids: Vec<i32> = conflicting_reservations
            .iter()
            .map(|r| r.reservation_id)
            .collect();
        ReservationTable::find()
            .filter(ResTableColumn::ReservationId.is_in(res_ids))
            .all(db)
            .await
            .map_err(|e| format!("Failed to fetch booked tables: {}", e))?
            .into_iter()
            .map(|rt| rt.table_id)
            .collect()
    };

    let result = all_tables
        .into_iter()
        .map(|t| TableWithStatusDTO {
            table_id: t.table_id,
            location: t.location.clone(),
            capacity: t.capacity,
            is_vip: t.is_vip,
            is_booked: booked_table_ids.contains(&t.table_id),
        })
        .collect();

    Ok(result)
}

pub async fn create_reservation(
    db: &DatabaseConnection,
    data: CreateReservationDTO,
) -> Result<i32, String> {
    let txn = db
        .begin()
        .await
        .map_err(|e| format!("Transaction error: {}", e))?;

    let conflicting = RestaurantReservation::find()
        .filter(ReservationColumn::ReservationDate.eq(data.reservation_date))
        .filter(ReservationColumn::TimeSlot.eq(data.time_slot))
        .filter(ReservationColumn::Location.eq(data.location.clone()))
        .filter(ReservationColumn::Status.ne("rejected"))
        .all(&txn)
        .await
        .map_err(|e| format!("Conflict check failed: {}", e))?;

    if !conflicting.is_empty() {
        let conflict_res_ids: Vec<i32> = conflicting.iter().map(|r| r.reservation_id).collect();
        let already_booked: Vec<i32> = ReservationTable::find()
            .filter(ResTableColumn::ReservationId.is_in(conflict_res_ids))
            .filter(ResTableColumn::TableId.is_in(data.table_ids.clone()))
            .all(&txn)
            .await
            .map_err(|e| format!("Table conflict check failed: {}", e))?
            .into_iter()
            .map(|rt| rt.table_id)
            .collect();

        if !already_booked.is_empty() {
            return Err(format!(
                "Tables {:?} are already reserved for this time slot",
                already_booked
            ));
        }
    }

    let reservation = ReservationActiveModel {
        passenger_id: Set(data.passenger_id),
        reservation_date: Set(data.reservation_date),
        time_slot: Set(data.time_slot),
        location: Set(data.location),
        status: Set("pending".to_string()),
        created_at: Set(Utc::now().into()),
        ..Default::default()
    };

    let saved = reservation
        .insert(&txn)
        .await
        .map_err(|e| format!("Failed to create reservation: {}", e))?;

    let table_count = data.table_ids.len() as i32;

    let junction_rows: Vec<ResTableActiveModel> = data
        .table_ids
        .into_iter()
        .map(|tid| ResTableActiveModel {
            reservation_id: Set(saved.reservation_id),
            table_id: Set(tid),
        })
        .collect();

    ReservationTable::insert_many(junction_rows)
        .exec(&txn)
        .await
        .map_err(|e| format!("Failed to link tables: {}", e))?;

    let vp = VoyagePassengers::find()
        .filter(VoyagePassengersColumn::PassengerId.eq(data.passenger_id))
        .one(&txn)
        .await
        .map_err(|e| format!("Failed to look up passenger voyage: {}", e))?;
    let voyage_id = match vp {
        Some(model) => model.voyage_id,
        None => 1,
    };

    let total_amount = table_count * 30;

    crate::services::transaction_service::create_transaction(
        &txn,
        data.passenger_id,
        voyage_id,
        "Restaurant Reservation".to_string(),
        total_amount,
    )
    .await?;

    txn.commit()
        .await
        .map_err(|e| format!("Commit failed: {}", e))?;
    Ok(saved.reservation_id)
}

pub async fn get_all_reservations(
    db: &DatabaseConnection,
) -> Result<Vec<ReservationWithTablesDTO>, String> {
    let reservations = RestaurantReservation::find()
        .order_by_desc(ReservationColumn::CreatedAt)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch reservations: {}", e))?;

    let mut result = Vec::with_capacity(reservations.len());

    for res in reservations {
        let junction = ReservationTable::find()
            .filter(ResTableColumn::ReservationId.eq(res.reservation_id))
            .all(db)
            .await
            .map_err(|e| format!("Failed to fetch junction: {}", e))?;

        let table_ids: Vec<i32> = junction.iter().map(|j| j.table_id).collect();

        let tables = RestaurantTable::find()
            .filter(TableColumn::TableId.is_in(table_ids))
            .all(db)
            .await
            .map_err(|e| format!("Failed to fetch tables: {}", e))?;

        let total_capacity: i32 = tables.iter().map(|t| t.capacity).sum();

        let table_summaries = tables
            .into_iter()
            .map(|t| TableSummaryDTO {
                table_id: t.table_id,
                location: t.location,
                capacity: t.capacity,
                is_vip: t.is_vip,
            })
            .collect();

        result.push(ReservationWithTablesDTO {
            reservation_id: res.reservation_id,
            passenger_id: res.passenger_id,
            reservation_date: res.reservation_date.to_string(),
            time_slot: res.time_slot.to_string(),
            location: res.location,
            status: res.status,
            created_at: res.created_at.to_string(),
            tables: table_summaries,
            total_capacity,
        });
    }

    Ok(result)
}

pub async fn update_reservation_status(
    db: &DatabaseConnection,
    data: UpdateReservationStatusDTO,
) -> Result<(), String> {
    let record = RestaurantReservation::find_by_id(data.reservation_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Reservation {} not found", data.reservation_id))?;

    let mut active: ReservationActiveModel = record.into();
    active.status = Set(data.status);
    active
        .update(db)
        .await
        .map_err(|e| format!("Failed to update status: {}", e))?;
    Ok(())
}
