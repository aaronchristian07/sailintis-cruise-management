use sea_orm::{ActiveModelTrait, DatabaseConnection, Set};
use sqlx::types::Uuid;
use crate::models::users::{ActiveModel as UserActiveModel, Model as UserModel};
use crate::models::crew_members::{ActiveModel as CrewActiveModel};
use crate::dto::request_dto::{CrewCreateDTO};
use crate::util::hash::{hash_password};

pub async fn create_crew_account(db: &DatabaseConnection, data: CrewCreateDTO) -> Result<UserModel, String> {
    let active_crew = CrewActiveModel {
        crew_username: Set(data.crew_username),
        // role: Set(data.role),
        // department: Set(data.department),
        ..Default::default()
    };
    let crew_member = active_crew.insert(db)
        .await
        .map_err(|e| format!("create crew error: {}", e))?;

    let hashed_password = hash_password(&data.password)?;
    let user_type = "crew_member";

    let active_user = UserActiveModel {
        id: Set(Uuid::new_v4()),
        display_name: Set(data.display_name),
        password_hash: Set(hashed_password),
        user_type: Set(user_type.to_string()),
        role_id: Set(data.role_id),
        passenger_id: Set(None),
        crew_member_id: Set(Some(crew_member.id)),
        ..Default::default()
    };

    let user = active_user.insert(db)
        .await
        .map_err(|e| format!("create user (crew) error: {}", e))?;

    Ok(user)
}

