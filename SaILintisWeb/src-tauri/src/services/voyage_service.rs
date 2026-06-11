use sea_orm::*;
use crate::dto::request_dto::{CreateVoyageDTO, UpdateVoyageDTO, CreateShipDTO};
use crate::dto::response_dto::VoyageWithOccupancyDTO;
use crate::models::{
    ships::{ActiveModel as ShipActiveModel, Entity as Ship, Model as ShipModel, Column as ShipColumn},
    voyages::{ActiveModel as VoyageActiveModel, Entity as Voyage, Model as VoyageModel, Column as VoyageColumn},
};

pub async fn create_ship(db: &DatabaseConnection, data: CreateShipDTO) -> Result<ShipModel, String> {
    let active = ShipActiveModel {
        name: Set(data.name),
        passenger_ceiling: Set(data.passenger_ceiling),
        ..Default::default()
    };
    active.insert(db).await.map_err(|e| format!("Failed to create ship: {}", e))
}

pub async fn get_all_ships(db: &DatabaseConnection) -> Result<Vec<ShipModel>, String> {
    Ship::find()
        .order_by_asc(ShipColumn::ShipId)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch ships: {}", e))
}

pub async fn create_voyage(db: &DatabaseConnection, data: CreateVoyageDTO) -> Result<VoyageModel, String> {
    Ship::find_by_id(data.ship_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Ship {} not found", data.ship_id))?;

    let active = VoyageActiveModel {
        ship_id: Set(data.ship_id),
        route_description: Set(data.route_description),
        departure_date: Set(data.departure_date),
        arrival_date: Set(data.arrival_date),
        status: Set("scheduled".to_string()),
        ..Default::default()
    };
    active.insert(db).await.map_err(|e| format!("Failed to create voyage: {}", e))
}

pub async fn get_all_voyages_with_occupancy(
    db: &DatabaseConnection,
) -> Result<Vec<VoyageWithOccupancyDTO>, String> {
    let voyages = Voyage::find()
        .find_also_related(crate::models::ships::Entity)
        .order_by_asc(VoyageColumn::DepartureDate)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch voyages: {}", e))?;

    let mut result = Vec::with_capacity(voyages.len());

    for (voyage, ship_opt) in voyages {
        let ship = ship_opt.ok_or_else(|| format!("Ship not found for voyage {}", voyage.voyage_id))?;

        let booked_count: i64 = crate::models::voyage_passengers::Entity::find()
            .filter(crate::models::voyage_passengers::Column::VoyageId.eq(voyage.voyage_id))
            .count(db)
            .await
            .map_err(|e| format!("Count error: {}", e))? as i64;

        result.push(VoyageWithOccupancyDTO {
            voyage_id: voyage.voyage_id,
            ship_id: voyage.ship_id,
            ship_name: ship.name,
            passenger_ceiling: ship.passenger_ceiling,
            route_description: voyage.route_description,
            departure_date: voyage.departure_date.to_string(),
            arrival_date: voyage.arrival_date.to_string(),
            status: voyage.status,
            booked_passenger_count: booked_count,
        });
    }

    Ok(result)
}

pub async fn update_voyage(db: &DatabaseConnection, data: UpdateVoyageDTO) -> Result<(), String> {
    let voyage = Voyage::find_by_id(data.voyage_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Voyage {} not found", data.voyage_id))?;

    Ship::find_by_id(data.ship_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Ship {} not found", data.ship_id))?;

    let mut active: VoyageActiveModel = voyage.into();
    active.ship_id = Set(data.ship_id);
    active.route_description = Set(data.route_description);
    active.departure_date = Set(data.departure_date);
    active.arrival_date = Set(data.arrival_date);
    active.status = Set(data.status);

    active.update(db).await.map_err(|e| format!("Failed to update voyage: {}", e))?;
    Ok(())
}

pub async fn delete_voyage(db: &DatabaseConnection, voyage_id: i32) -> Result<(), String> {
    let voyage = Voyage::find_by_id(voyage_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Voyage {} not found", voyage_id))?;

    voyage.delete(db).await.map_err(|e| format!("Failed to delete voyage: {}", e))?;
    Ok(())
}