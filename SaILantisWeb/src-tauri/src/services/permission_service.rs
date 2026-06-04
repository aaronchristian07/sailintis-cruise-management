use sea_orm::{ColumnTrait, DatabaseConnection, EntityTrait, PaginatorTrait, QueryFilter};

use crate::models::permissions::{ActiveModel as PermissionActiveModel, Column as PermissionColumn, Entity as Permission, Model as PermissionModel};
use crate::models::roles_permissions::{ActiveModel as RolePermissionActiveModel, Column as RolePermissionColumn, Entity as RolePermission, Model as RolePermissionModel};

pub async fn verify_page_access(
    db: &DatabaseConnection,
    role_id: i32,
    target_permission: String
) -> Result<bool, String> {
    let has_access = RolePermission::find()
    .inner_join(Permission)
    .filter(RolePermissionColumn::RoleId.eq(role_id))
    .filter(PermissionColumn::Name.eq(target_permission.trim().to_lowercase()))
    .count(db)
    .await
    .map_err(|e| format!("get page access error: {}", e))?;

    Ok(has_access > 0)
}