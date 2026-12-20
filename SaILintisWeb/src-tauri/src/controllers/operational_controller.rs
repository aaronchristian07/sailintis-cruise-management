use tauri::State;
use crate::AppState;
use crate::dto::{
    request_dto::{EscalateIssueDTO, MakeAnnouncementDTO},
    response_dto::{BoardingStatusDTO, BoardingTimelineEntryDTO},
};
use crate::models::{operational_issue::Model as IssueModel, ship_announcement::Model as AnnouncementModel};
use crate::services::operational_service;

#[tauri::command]
pub async fn get_boarding_status(
    state: State<'_, AppState>,
) -> Result<BoardingStatusDTO, String> {
    operational_service::get_boarding_status(&state.db_conn).await
}
#[tauri::command]
pub async fn get_boarding_timeline(
    state: State<'_, AppState>,
) -> Result<Vec<BoardingTimelineEntryDTO>, String> {
    operational_service::get_boarding_timeline(&state.db_conn).await
}

#[tauri::command]
pub async fn make_announcement(
    state: State<'_, AppState>,
    data: MakeAnnouncementDTO,
) -> Result<AnnouncementModel, String> {
    operational_service::make_announcement(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_announcements(
    state: State<'_, AppState>
) -> Result<Vec<AnnouncementModel>, String> {
    operational_service::get_announcements(&state.db_conn).await
}

#[tauri::command]
pub async fn escalate_issue(
    state: State<'_, AppState>,
    data: EscalateIssueDTO,
) -> Result<IssueModel, String> {
    operational_service::escalate_issue(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_issues(
    state: State<'_, AppState>,
) -> Result<Vec<IssueModel>, String> {
    operational_service::get_all_issues(&state.db_conn).await
}
