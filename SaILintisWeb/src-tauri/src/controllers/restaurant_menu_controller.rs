use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{CreateMenuItemDTO, UpdateMenuItemDTO};
use crate::models::restaurant_menu::Model as MenuModel;
use crate::services::{passenger_service, restaurant_menu_service};

#[tauri::command(rename_all = "camelCase")]
pub async fn get_restaurant_menu(
    state: State<'_, AppState>,
    passenger_id: i32,
    crew_id: i32,
) -> Result<Vec<MenuModel>, String> {
    let mut privilege: i32 = 0;
    
    if passenger_id > 0 {
        match passenger_service::get_passenger_vip(&state.db_conn, passenger_id).await {
            Ok(_is_vip) => privilege = 1,
            Err(err) => {
                println!("Failed to fetch VIP status: {}", err); 
            }
        }
    }
    else if crew_id > 0 {
        privilege = 2;
        // todo: check permission too, shld do the same for event schedules
    }

    restaurant_menu_service::get_all(&state.db_conn, privilege).await
}

#[tauri::command]
pub async fn create_menu_item(
    state: State<'_, AppState>,
    data: CreateMenuItemDTO,
) -> Result<MenuModel, String> {
    restaurant_menu_service::create(&state.db_conn, data).await
}

#[tauri::command]
pub async fn update_menu_item(
    state: State<'_, AppState>,
    data: UpdateMenuItemDTO,
) -> Result<(), String> {
    restaurant_menu_service::update(&state.db_conn, data).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn delete_menu_item(
    state: State<'_, AppState>,
    menu_id: i32,
) -> Result<(), String> {
    restaurant_menu_service::delete(&state.db_conn, menu_id).await
}
