use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{CreateCrewPromotionDTO, DecideCrewPromotionDTO};
use crate::dto::response_dto::CrewPromotionResponseDTO;
use crate::services::crew_promotion_service;

#[tauri::command]
pub async fn propose_crew_promotion(state: State<'_, AppState>, data: CreateCrewPromotionDTO) -> Result<CrewPromotionResponseDTO, String> {
    crew_promotion_service::propose_promotion(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_crew_promotions(state: State<'_, AppState>) -> Result<Vec<CrewPromotionResponseDTO>, String> {
    crew_promotion_service::get_all_promotions(&state.db_conn).await
}

#[tauri::command]
pub async fn decide_crew_promotion(state: State<'_, AppState>, data: DecideCrewPromotionDTO) -> Result<(), String> {
    let valid = ["accepted", "rejected", "promoted"];
    if !valid.contains(&data.status.as_str()) {
        return Err("Status must be 'accepted', 'rejected', or 'promoted'".to_string());
    }

    crew_promotion_service::decide_promotion(&state.db_conn, data).await
}
