use sea_orm::{DatabaseConnection, EntityTrait};

use crate::{dto::response_dto::RoleResponseDTO, models::roles::{ActiveModel as RoleActiveModel, Column as RoleColumn, Entity as Role, Model as RoleModel}};

pub async fn get_all_roles(
    db: &DatabaseConnection,
) -> Result<Vec<RoleResponseDTO>, String> {
    let all_roles = Role::find()
        .all(db)
        .await
        .map_err(|e| format!("failed to fetch user IDs`: {}", e))?;

    let mut roles: Vec<RoleResponseDTO> = Vec::new();

    for role in &all_roles {
        roles.push({RoleResponseDTO {
            role_id: role.id,
            role_name: role.name.clone(),
        }
    })}

    Ok(roles)
}