use tauri::State;
use crate::dto::response_dto::UpdateCrewResponseDTO;
use crate::{AppState};
use crate::models::users::{Model as UserModel};
use crate::dto::request_dto::{CrewCreateDTO, UpdateCrewRequestDTO};
use crate::services::crew_service::{self, create_crew_account};

#[tauri::command]
pub async fn enter_crew_account(state: State<'_, AppState>, data: CrewCreateDTO) -> Result<UserModel, String> {
    create_crew_account(&state.db_conn, data)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn update_crew_account(
    state: State<'_, AppState>,
    data: UpdateCrewRequestDTO,
) -> Result<UpdateCrewResponseDTO, String> {
    crew_service::update_crew(&state.db_conn, data).await
}