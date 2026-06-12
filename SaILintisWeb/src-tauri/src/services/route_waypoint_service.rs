use sea_orm::*;
use crate::{
    dto::{
        request_dto::{CreateWaypointDTO, UpdateWaypointDTO},
    },
    models::{
        route_waypoint::{ActiveModel as WaypointActiveModel, Model as WaypointModel, Entity as RouteWaypoint, Column as WaypointColumn}
    },
};

pub async fn add_waypoint(db: &DatabaseConnection, data: CreateWaypointDTO) -> Result<WaypointModel, String> {
    RouteWaypoint::find_by_id(data.voyage_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Voyage {} not found", data.voyage_id))?;

    let active = WaypointActiveModel {
        voyage_id: Set(data.voyage_id),
        port_name: Set(data.port_name),
        sequence_order: Set(data.sequence_order),
        scheduled_arrival: Set(data.scheduled_arrival),
        scheduled_departure: Set(data.scheduled_departure),
        notes: Set(data.notes),
        ..Default::default()
    };

    let new_waypoint = active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to add waypoint: {}", e))?;

    Ok(new_waypoint)
}

pub async fn update_waypoint(
    db: &DatabaseConnection,
    data: UpdateWaypointDTO,
) -> Result<WaypointModel, String> {
    let waypoint = RouteWaypoint::find_by_id(data.waypoint_id)
        .one(db)
        .await
        .map_err(|e| format!("Database error while fetching waypoint: {}", e))?
        .ok_or_else(|| format!("Waypoint with ID {} not found", data.waypoint_id))?;

    let mut active_model: WaypointActiveModel = waypoint.into();

    active_model.port_name = Set(data.port_name);
    active_model.sequence_order = Set(data.sequence_order);
    active_model.notes = Set(data.notes);
    active_model.scheduled_arrival = Set(data.scheduled_arrival);
    active_model.scheduled_departure = Set(data.scheduled_departure);

    let updated_model = active_model
        .update(db)
        .await
        .map_err(|e| format!("Failed to update waypoint record: {}", e))?;

    Ok(updated_model)
}

pub async fn get_waypoints_by_voyage(db: &DatabaseConnection, voyage_id: i32) -> Result<Vec<WaypointModel>, String> {
    RouteWaypoint::find()
        .filter(WaypointColumn::VoyageId.eq(voyage_id))
        .order_by_asc(WaypointColumn::SequenceOrder)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch all waypoints: {}", e))
}
