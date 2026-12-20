use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{CreateVoyageDTO, UpdateVoyageDTO, CreateShipDTO};
use crate::dto::response_dto::VoyageWithOccupancyDTO;
use crate::models::{ships::Model as ShipModel, voyages::Model as VoyageModel};
use crate::services::voyage_service;

#[tauri::command]
pub async fn create_ship(
    state: State<'_, AppState>,
    data: CreateShipDTO,
) -> Result<ShipModel, String> {
    voyage_service::create_ship(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_ships(
    state: State<'_, AppState>,
) -> Result<Vec<ShipModel>, String> {
    voyage_service::get_all_ships(&state.db_conn).await
}

#[tauri::command]
pub async fn create_voyage(
    state: State<'_, AppState>,
    data: CreateVoyageDTO,
) -> Result<VoyageModel, String> {
    voyage_service::create_voyage(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_voyages(
    state: State<'_, AppState>,
) -> Result<Vec<VoyageWithOccupancyDTO>, String> {
    voyage_service::get_all_voyages_with_occupancy(&state.db_conn).await
}

#[tauri::command]
pub async fn update_voyage(
    state: State<'_, AppState>,
    data: UpdateVoyageDTO,
) -> Result<(), String> {
    voyage_service::update_voyage(&state.db_conn, data).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn delete_voyage(
    state: State<'_, AppState>,
    voyage_id: i32,
) -> Result<(), String> {
    voyage_service::delete_voyage(&state.db_conn, voyage_id).await
}
