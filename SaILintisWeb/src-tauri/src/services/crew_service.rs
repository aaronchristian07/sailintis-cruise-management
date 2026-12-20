use sea_orm::{ActiveModelTrait, DatabaseConnection, EntityTrait, Set};
use sqlx::types::Uuid;
use crate::dto::response_dto::{UpdateCrewResponseDTO};
use crate::models::users::{ActiveModel as UserActiveModel, Model as UserModel, Entity as User};
use crate::models::crew_members::{ActiveModel as CrewActiveModel, Entity as Crew};
use crate::dto::request_dto::{CrewCreateDTO, UpdateCrewRequestDTO};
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


pub async fn update_crew(
    db: &DatabaseConnection,
    data: UpdateCrewRequestDTO
) -> Result<UpdateCrewResponseDTO, String> {
    let user_record = User::find_by_id(data.id)
        .one(db)
        .await
        .map_err(|e| e.to_string())?
        .ok_or_else(|| "no user with target ID".to_string())?;

    let c_id = user_record.crew_member_id
        .ok_or_else(|| "user is not crew".to_string())?;

    let mut user_active: UserActiveModel = user_record.into();
    user_active.display_name = Set(data.display_name);
    if let Some(password) = data.password {
        let hashed_password = hash_password(&password)?;
        user_active.password_hash = Set(hashed_password);
    }
    user_active.role_id = Set(data.role_id);
    user_active.is_active = Set(data.is_active);
    

    let user_updated = user_active.update(db).await
        .map_err(|e| format!("update user (crew) failed: {}", e))?;

    let crew_record = Crew::find_by_id(c_id)
        .one(db)
        .await
        .map_err(|e| e.to_string())?
        .ok_or_else(|| "get crew profile failed".to_string())?;

    let mut crew_active: CrewActiveModel = crew_record.into();
    crew_active.crew_username = Set(data.crew_username);

    let crew_updated = crew_active.update(db).await
        .map_err(|e| format!("update crew failed: {}", e))?;

    Ok(UpdateCrewResponseDTO {
        crew_username: crew_updated.crew_username,
        display_name: user_updated.display_name,
        role_id: user_updated.role_id,
        is_active: user_updated.is_active,
    })
}
