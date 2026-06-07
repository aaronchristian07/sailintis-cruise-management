use crate::models::performance_seats::{Model as PerformanceSeatModel, ActiveModel as PerformanceSeatActiveModel, Column as PerformanceSeatsColumn, Entity as PerformanceSeat};
use sea_orm::{DatabaseConnection, EntityTrait, Set, QueryFilter, QueryOrder, ColumnTrait};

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
    PerformanceSeat::find()
        .filter(PerformanceSeatsColumn::PerformanceId.eq(performance_id))
        .order_by_asc(PerformanceSeatsColumn::RowIndex)
        .order_by_asc(PerformanceSeatsColumn::ColIndex)
        .all(db)
        .await
        .map_err(|e| format!("Failed to retrieve seats for performance: {}", e))
}