use tauri::State;

use crate::dto::request_dto::{
    TriggerBackupDTO,
};
use crate::dto::response_dto::{DataBackupResponseDTO};
use crate::services::backup_service;
use crate::AppState;

#[tauri::command]
pub async fn get_all_data_backups(
    state: State<'_, AppState>,
) -> Result<Vec<DataBackupResponseDTO>, String> {
    backup_service::get_all_backups(&state.db_conn).await
}

#[tauri::command]
pub async fn trigger_data_backup(
    state: State<'_, AppState>,
    data: TriggerBackupDTO,
) -> Result<DataBackupResponseDTO, String> {
    backup_service::trigger_backup(&state.db_conn, data).await
}
