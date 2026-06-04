use sea_orm::{ActiveModelTrait, DatabaseConnection, Set};
use sqlx::types::Uuid;
use crate::models::users::{ActiveModel as UserActiveModel, Model as UserModel};
use crate::models::passengers::{ActiveModel as PassengerActiveModel};
use crate::dto::request_dto::{PassengerRegisterDTO};
use crate::util::hash::{hash_password};

pub async fn register_passenger(db: &DatabaseConnection, data: PassengerRegisterDTO) -> Result<UserModel, String> {
    let active_passenger = PassengerActiveModel {
        email: Set(data.email),
        is_vip: Set(false),
        ..Default::default()
    };
    let passenger = active_passenger.insert(db)
        .await
        .map_err(|e| format!("passenger register error: {}", e))?;

    let hashed_password = hash_password(&data.password)?;
    let user_type = "passenger";

    let active_user = UserActiveModel {
        id: Set(Uuid::new_v4()),
        password_hash: Set(hashed_password),
        display_name: Set(data.display_name),
        user_type: Set(user_type.to_string()),
        // role_id: Set(data.role_id),
        role_id: Set(0),
        passenger_id: Set(Some(passenger.id)),
        crew_member_id: Set(None),
        ..Default::default()
    };
    
    let user = active_user.insert(db)
        .await
        .map_err(|e| format!("user (passenger) register error: {}", e))?;

    Ok(user)
}