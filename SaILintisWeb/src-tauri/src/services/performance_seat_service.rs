use crate::{
    dto::request_dto::{BookSeatsRequestDTO, EarlyAccessSeatDTO},
    models::performance_seats::{
        ActiveModel as PerformanceSeatActiveModel, Column as PerformanceSeatsColumn,
        Entity as PerformanceSeat, Model as PerformanceSeatModel,
    },
};
use sea_orm::{
    ActiveModelTrait, ColumnTrait, DatabaseConnection, EntityTrait, QueryFilter, QueryOrder, Set,
    TransactionTrait,
};

pub async fn generate_seats_for_performance(
    db: &DatabaseConnection,
    performance_id: i32,
) -> Result<(), String> {
    let mut seats_to_insert = Vec::with_capacity(75);

    for row in 1..=5 {
        for col in 1..=15 {
            let seat = PerformanceSeatActiveModel {
                performance_id: Set(performance_id),
                row_index: Set(row),
                col_index: Set(col),
                is_occupied: Set(false),
                is_vip: Set(false),
                occupied_by_passenger_id: Set(None),
                ..Default::default()
            };
            seats_to_insert.push(seat);
        }
    }

    PerformanceSeat::insert_many(seats_to_insert)
        .exec_with_returning(db)
        .await
        .map_err(|e| format!("Failed to batch seed theater seating rows: {}", e))?;

    Ok(())
}

pub async fn get_seats_by_performance_id(
    db: &DatabaseConnection,
    performance_id: i32,
) -> Result<Vec<PerformanceSeatModel>, String> {
    println!("performance_id: {}", performance_id);

    let seats = PerformanceSeat::find()
        .filter(PerformanceSeatsColumn::PerformanceId.eq(performance_id))
        .order_by_asc(PerformanceSeatsColumn::RowIndex)
        .order_by_asc(PerformanceSeatsColumn::ColIndex)
        .all(db)
        .await
        .map_err(|e| format!("Failed to retrieve seats for performance: {}", e))?;

    Ok(seats)
}

pub async fn book_performance_seats_transaction(
    db: &DatabaseConnection,
    data: BookSeatsRequestDTO,
) -> Result<(), String> {
    let txn = db
        .begin()
        .await
        .map_err(|e| format!("Failed to initialize database transaction: {}", e))?;

    let target_seats = PerformanceSeat::find()
        .filter(PerformanceSeatsColumn::PerformanceId.eq(data.performance_id))
        .filter(PerformanceSeatsColumn::SeatId.is_in(data.seat_ids.clone()))
        .all(&txn)
        .await
        .map_err(|e| format!("Failed to verify targeted seats: {}", e))?;

    if target_seats.len() != data.seat_ids.len() {
        return Err("some of the seats to be booked do not exist".to_string());
    }

    let mut total_amount = 0;
    for seat in &target_seats {
        if seat.is_occupied {
            return Err("seat slot(s) already occupied".to_string());
        }
        if seat.is_vip {
            total_amount += 100;
        } else {
            total_amount += 50;
        }
    }

    for seat in target_seats {
        let mut active_seat: PerformanceSeatActiveModel = seat.into();

        active_seat.is_occupied = Set(true);
        active_seat.occupied_by_passenger_id = Set(Some(data.passenger_id));

        active_seat
            .update(&txn)
            .await
            .map_err(|e| format!("Failed to update state for seat: {}", e))?;
    }

    use crate::models::voyage_passengers::{
        Column as VoyagePassengersColumn, Entity as VoyagePassengers,
    };
    let vp = VoyagePassengers::find()
        .filter(VoyagePassengersColumn::PassengerId.eq(data.passenger_id))
        .one(&txn)
        .await
        .map_err(|e| format!("Failed to look up passenger voyage: {}", e))?;
    let voyage_id = match vp {
        Some(model) => model.voyage_id,
        None => 1,
    };

    crate::services::transaction_service::create_transaction(
        &txn,
        data.passenger_id,
        voyage_id,
        "Performance Seat".to_string(),
        total_amount,
    )
    .await?;

    txn.commit()
        .await
        .map_err(|e| format!("Failed to commit seat reservation transaction: {}", e))?;

    Ok(())
}

pub async fn open_early_access_seats(
    db: &DatabaseConnection,
    data: Vec<EarlyAccessSeatDTO>,
) -> Result<(), String> {
    let txn = db
        .begin()
        .await
        .map_err(|e| format!("Failed to initialize database transaction: {}", e))?;

    for seat_dto in data {
        let existing_seat = PerformanceSeat::find_by_id(seat_dto.seat_id)
            .one(&txn)
            .await
            .map_err(|e| {
                format!(
                    "Database error looking up seat ID {}: {}",
                    seat_dto.seat_id, e
                )
            })?
            .ok_or_else(|| format!("Seat with ID {} not found", seat_dto.seat_id))?;

        let mut active_seat: PerformanceSeatActiveModel = existing_seat.into();

        active_seat.is_vip = Set(seat_dto.is_vip);

        active_seat
            .update(&txn)
            .await
            .map_err(|e| format!("Failed to update seat ID {}: {}", seat_dto.seat_id, e))?;
    }

    txn.commit()
        .await
        .map_err(|e| format!("Failed to commit seat reservation transaction: {}", e))?;

    Ok(())
}
