use std::{str::FromStr, time::Duration};
use chrono::Utc;
use rand::Rng;
use rust_decimal::Decimal;
use sea_orm::*;
use crate::{
    dto::{
        request_dto::CreateDashboardEntryDTO,
        response_dto::ShipDashboardResponseDTO,
    },
    models::{
        ship_dashboard::{ActiveModel as DashboardActiveModel, Entity as ShipDashboard, Column as DashboardColumn},
    },
};

pub async fn get_latest_dashboard(db: &DatabaseConnection, voyage_id: i32) -> Result<ShipDashboardResponseDTO, String> {
    let entry = ShipDashboard::find()
        .filter(DashboardColumn::VoyageId.eq(voyage_id))
        .order_by_desc(DashboardColumn::RecordedAt)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| "No dashboard entries found".to_string())?;

    Ok(ShipDashboardResponseDTO {
        dashboard_id: entry.dashboard_id,
        speed_knots: entry.speed_knots.to_string(),
        engine_temperature_celsius: entry.engine_temperature_celsius.to_string(),
        fuel_level_percent: entry.fuel_level_percent.to_string(),
        recorded_at: entry.recorded_at.to_string(),
    })
}

pub async fn create_dashboard_entry(
    db: &DatabaseConnection,
    data: CreateDashboardEntryDTO,
) -> Result<(), String> {
    let active = DashboardActiveModel {
        voyage_id: Set(1),
        speed_knots: Set(data.speed_knots),
        engine_temperature_celsius: Set(data.engine_temperature_celsius),
        fuel_level_percent: Set(data.fuel_level_percent),
        recorded_at: Set(Utc::now().into()),
        ..Default::default()
    };

    active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to insert dashboard entry: {}", e))?;

    Ok(())
}

pub fn start_dashboard_entry_generator(db: &DatabaseConnection) {
    let db = db.clone();

    tauri::async_runtime::spawn(async move {
        let mut interval = tokio::time::interval(Duration::from_secs(60));

        let latest_dashboard = get_latest_dashboard(&db, 1).await.unwrap();
        let mut current_fuel = Decimal::from_str(&latest_dashboard.fuel_level_percent)
            .unwrap_or_else(|_| Decimal::from_f64_retain(100.0).unwrap()); 
        
        loop {
            interval.tick().await;
            
            let (random_speed, random_temp, fuel_consumed) = {
                let mut rng = rand::thread_rng(); 
                (
                    Decimal::from_f64_retain(rng.gen_range(15.0..28.5)).unwrap(),
                    Decimal::from_f64_retain(rng.gen_range(42.0..88.0)).unwrap(),
                    Decimal::from_f64_retain(rng.gen_range(0.8..2.0)).unwrap(),
                )
            };
            
            if current_fuel >= fuel_consumed {
                current_fuel -= fuel_consumed;
            } else {
                current_fuel = Decimal::ZERO;
            }

            let dto = CreateDashboardEntryDTO {
                speed_knots: random_speed,
                engine_temperature_celsius: random_temp,
                fuel_level_percent: current_fuel,
            };

            if let Err(err) = create_dashboard_entry(&db, dto).await {
                eprintln!("Error in telemetry background worker: {}", err);
            }
        }
    });
}
