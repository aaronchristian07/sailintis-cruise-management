use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{
    CreateWaypointDTO, UpdateWaypointDTO,
};
use crate::models::route_waypoint::Model as WaypointModel;
use crate::services::route_waypoint_service;

#[tauri::command]
pub async fn add_route_waypoint(
    state: State<'_, AppState>,
    data: CreateWaypointDTO,
) -> Result<WaypointModel, String> {
    route_waypoint_service::add_waypoint(&state.db_conn, data).await
}

#[tauri::command]
pub async fn update_route_waypoint(
    state: State<'_, AppState>,
    data: UpdateWaypointDTO,
) -> Result<WaypointModel, String> {
    route_waypoint_service::update_waypoint(&state.db_conn, data).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn get_voyage_waypoints(
    state: State<'_, AppState>,
    voyage_id: i32,
) -> Result<Vec<WaypointModel>, String> {
    route_waypoint_service::get_waypoints_by_voyage(&state.db_conn, voyage_id).await
}
