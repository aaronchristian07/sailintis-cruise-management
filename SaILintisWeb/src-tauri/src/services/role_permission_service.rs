use sea_orm::{ColumnTrait, DatabaseConnection, EntityTrait, Set, QueryFilter};

use crate::dto::request_dto::{CheckRolePermissionDTO, PermissionState};
use crate::models::roles_permissions::{ActiveModel as RolePermissionActiveModel, Column as RolePermissionColumn, Entity as RolePermission};
use crate::models::permissions::{Column as PermissionColumn, Entity as Permission};

pub async fn update_role_permissions(
    db: &DatabaseConnection,
    role_id: i32,
    data: Vec<PermissionState>
) -> Result<String, String> {
    let permissions_to_delete: Vec<i32> = data
        .iter()
        .filter(|state| !state.is_enabled)
        .map(|state| state.permission_id)
        .collect();

    if !permissions_to_delete.is_empty() {
        RolePermission::delete_many()
        .filter(RolePermissionColumn::RoleId.eq(role_id))
        .filter(RolePermissionColumn::PermissionId.is_in(permissions_to_delete))
        .exec(db)
        .await
        .map_err(|e| format!("Failed to delete permissions: {}", e))?;
    }

    let permissions_to_insert: Vec<RolePermissionActiveModel> = data
        .into_iter()
        .filter(|state| state.is_enabled)
        .map(|state| RolePermissionActiveModel {
            role_id: Set(role_id),
            permission_id: Set(state.permission_id),
            ..Default::default()
        })
        .collect();
    
    if !permissions_to_insert.is_empty() {
        RolePermission::insert_many(permissions_to_insert)
            .exec(db)
            .await
            .map_err(|e| format!("Failed to insert role permissions: {}", e))?;
    }
    
    Ok("Role permissions successfully configured".to_string())
}

pub async fn check_role_has_permission(
    db: &DatabaseConnection,
    data: CheckRolePermissionDTO
) -> Result<bool, String> {
    let exists = RolePermission::find()
        .filter(RolePermissionColumn::RoleId.eq(data.role_id))
        .find_also_related(Permission)
        .filter(PermissionColumn::Name.eq(&data.permission_name))
        .one(db)
        .await
        .map_err(|e| format!("Failed to check role for permission: {}", e))?;

    Ok(exists.is_some())
}