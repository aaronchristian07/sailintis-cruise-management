use sea_orm::{ColumnTrait, DatabaseConnection, EntityTrait, PaginatorTrait, QueryFilter};

use crate::dto::response_dto::GetPermissionResponseDTO;
use crate::models::permissions::{ Column as PermissionColumn, Entity as Permission, Model as PermissionModel};
use crate::models::roles_permissions::{ Column as RolePermissionColumn, Entity as RolePermission, Model as RolePermissionModel};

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

pub async fn get_all_permissions(
    db: &DatabaseConnection,
) -> Result<Vec<GetPermissionResponseDTO>, String> {
    let all_permissions = Permission::find()
        .all(db)
        .await
        .map_err(|e| format!("failed to fetch permissions`: {}", e))?;

    let mut permissions: Vec<GetPermissionResponseDTO> = Vec::new();

    for permission in &all_permissions {
        permissions.push({GetPermissionResponseDTO {
            permission_id: permission.id,
            permission_name: permission.name.clone()
        }
    })}

    Ok(permissions)
}

pub async fn get_permissions_for_role(
    db: &DatabaseConnection,
    role_id: i32
) -> Result<Vec<GetPermissionResponseDTO>, String> {
    let permissions_by_role = RolePermission::find()
        .filter(RolePermissionColumn::RoleId.eq(role_id))
        .find_also_related(Permission)
        .all(db)
        .await
        .map_err(|e| format!("user get details error: {}", e))?;

    let mut permissions: Vec<GetPermissionResponseDTO> = Vec::new();
    
    for (_, permission) in &permissions_by_role {
        if let Some(perm) = permission {
            permissions.push(GetPermissionResponseDTO {
                permission_id: perm.id,
                permission_name: perm.name.clone()
            });
        }
    }

    Ok(permissions)
}