use sea_orm::*;
use uuid::Uuid;
use crate::dto::request_dto::{UpdateCrewRequest, UpdatePassengerRequest};
use crate::dto::response_dto::*;
use crate::models::users::{ActiveModel as UserActiveModel, Column as UserColumn, Entity as User, Model as UserModel};
use crate::models::passengers::{ActiveModel as PassengerActiveModel, Column as PassengerColumn, Entity as Passenger};
use crate::models::crew_members::{ActiveModel as CrewActiveModel, Column as CrewColumn, Entity as Crew};
use crate::models::roles::{ActiveModel as RoleActiveModel, Column as RoleColumn, Entity as Role};

pub async fn get_all_user_details(
    db: &DatabaseConnection,
) -> Result<Vec<UserResponseDTO>, String> {
    let all_users = User::find()
        .all(db)
        .await
        .map_err(|e| format!("failed to fetch user IDs`: {}", e))?;

    let mut passenger_user_ids = Vec::new();
    let mut crew_user_ids = Vec::new();

    for user in &all_users {
        if user.passenger_id.is_some() {
            passenger_user_ids.push(user.id);
        } else if user.crew_member_id.is_some() {
            crew_user_ids.push(user.id);
        }
    }

    let passenger_results = User::find()
        .filter(UserColumn::Id.is_in(passenger_user_ids))
        .find_also_related(Passenger)
        .find_also_related(Role)
        .all(db)
        .await
        .map_err(|e| format!("failed to fetch passenger batch: {}", e))?;

    let crew_results = User::find()
        .filter(UserColumn::Id.is_in(crew_user_ids))
        .find_also_related(Crew)
        .find_also_related(Role)
        .all(db)
        .await
        .map_err(|e| format!("failed to fetch crew batch: {}", e))?;

    let mut user_dtos = Vec::with_capacity(all_users.len());

    for (user, passenger, role) in passenger_results {
        let p = passenger.ok_or_else(|| format!("Expected passenger record missing for user {}", user.id))?;
        let r = role.ok_or_else(|| format!("Expected role missing for user {}", user.id))?;

        user_dtos.push(UserResponseDTO {
            id: user.id,
            display_name: user.display_name,
            profile_picture: user.profile_picture,
            user_type: user.user_type,
            role_id: user.role_id,
            role_name: r.name,
            is_active: user.is_active,
            passenger: Some(PassengerDetail { email: p.email, is_vip: p.is_vip }),
            crew: None,
        });
    }

    for (user, crew, role) in crew_results {
        let c = crew.ok_or_else(|| format!("Expected crew record missing for user {}", user.id))?;
        let r = role.ok_or_else(|| format!("Expected role missing for user {}", user.id))?;

        user_dtos.push(UserResponseDTO {
            id: user.id,
            display_name: user.display_name,
            profile_picture: user.profile_picture,
            user_type: user.user_type,
            role_id: user.role_id,
            role_name: r.name,
            is_active: user.is_active,
            passenger: None,
            crew: Some(CrewDetail { crew_username: c.crew_username }),
        });
    }

    Ok(user_dtos)
}

pub async fn get_user_details(
    db: &DatabaseConnection,
    user_id: Uuid
) -> Result<UserResponseDTO, String> {
    let (user, role_option) = User::find_by_id(user_id)
        .find_also_related(Role)
        .one(db)
        .await
        .map_err(|e| format!("user get details error: {}", e))?
        .ok_or_else(|| format!("User with ID {} not found", user_id))?;

    let role = role_option.ok_or_else(|| format!("User {} does not have a role", user_id))?;

    let mut passenger_payload = None;
    let mut crew_payload = None;

    if let Some(p_id) = user.passenger_id {
        let passenger = Passenger::find_by_id(p_id)
            .one(db)
            .await
            .map_err(|e| format!("fetch passenger profile error: {}", e))?
            .ok_or_else(|| format!("no passenger for ID {}", p_id))?;

        passenger_payload = Some(PassengerDetail {
            email: passenger.email,
            is_vip: passenger.is_vip,
        });
    } else if let Some(c_id) = user.crew_member_id {
        let crew = Crew::find_by_id(c_id)
            .one(db)
            .await
            .map_err(|e| format!("fetch crew profile error: {}", e))?
            .ok_or_else(|| format!("no crew for ID {}", c_id))?;

        crew_payload = Some(CrewDetail {
            crew_username: crew.crew_username,
        });
    } else {
        return Err("user is neither passenger nor crew".to_string());
    }

    Ok(UserResponseDTO {
        id: user.id,
        display_name: user.display_name,
        profile_picture: user.profile_picture,
        user_type: user.user_type,
        role_id: user.role_id,
        role_name: role.name,
        is_active: user.is_active,
        passenger: passenger_payload,
        crew: crew_payload,
    })
}

pub async fn update_passenger(
    db: &DatabaseConnection,
    payload: UpdatePassengerRequest
) -> Result<UserResponseDTO, String> {
    let user_record = User::find_by_id(payload.id)
        .one(db)
        .await
        .map_err(|e| e.to_string())?
        .ok_or_else(|| "no user with target ID".to_string())?;

    let p_id = user_record.passenger_id
        .ok_or_else(|| "user is not passenger".to_string())?;

    let mut user_active: UserActiveModel = user_record.into();
    user_active.display_name = Set(payload.display_name);
    user_active.profile_picture = Set(payload.profile_picture);
    user_active.user_type = Set(payload.user_type);
    user_active.role_id = Set(payload.role_id);
    user_active.is_active = Set(payload.is_active);
    user_active.update(db).await
        .map_err(|e| format!("update user (passenger) failed: {}", e))?;

    let passenger_record = Passenger::find_by_id(p_id)
        .one(db)
        .await
        .map_err(|e| e.to_string())?
        .ok_or_else(|| "get passenger details failed ".to_string())?;

    let mut passenger_active: PassengerActiveModel = passenger_record.into();
    passenger_active.email = Set(payload.email);
    passenger_active.is_vip = Set(payload.is_vip);
    passenger_active.update(db).await
        .map_err(|e| format!("update passenger profile failed {}", e))?;

    self::get_user_details(db, payload.id).await
}

pub async fn update_crew(
    db: &DatabaseConnection,
    payload: UpdateCrewRequest
) -> Result<UserResponseDTO, String> {
    let user_record = User::find_by_id(payload.id)
        .one(db)
        .await
        .map_err(|e| e.to_string())?
        .ok_or_else(|| "no user with target ID".to_string())?;

    let c_id = user_record.crew_member_id
        .ok_or_else(|| "user is not crew".to_string())?;

    let mut user_active: UserActiveModel = user_record.into();
    user_active.display_name = Set(payload.display_name);
    user_active.profile_picture = Set(payload.profile_picture);
    user_active.user_type = Set(payload.user_type);
    user_active.role_id = Set(payload.role_id);
    user_active.is_active = Set(payload.is_active);
    user_active.update(db).await
        .map_err(|e| format!("update user (crew) failed: {}", e))?;

    let crew_record = Crew::find_by_id(c_id)
        .one(db)
        .await
        .map_err(|e| e.to_string())?
        .ok_or_else(|| "get crew profiel failed".to_string())?;

    let mut crew_active: CrewActiveModel = crew_record.into();
    crew_active.crew_username = Set(payload.crew_username);
    crew_active.update(db).await
        .map_err(|e| format!("update crew failed: {}", e))?;

    self::get_user_details(db, payload.id).await
}

pub async fn delete_user(
    db: &DatabaseConnection,
    user_id: Uuid
) -> Result<String, String> {
    let user_record = User::find_by_id(user_id)
        .one(db)
        .await
        .map_err(|e| e.to_string())?
        .ok_or_else(|| "cant find user to del".to_string())?;

    let passenger_target = user_record.passenger_id;
    let crew_target = user_record.crew_member_id;

    let user_active: UserActiveModel = user_record.into();
    user_active.delete(db).await.map_err(|e| format!("cant delete user (passenger): {}", e))?;

    if let Some(p_id) = passenger_target {
        Passenger::delete_by_id(p_id)
            .exec(db)
            .await
            .map_err(|e| format!("cant delete passenger: {}", e))?;
    } else if let Some(c_id) = crew_target {
        Crew::delete_by_id(c_id)
            .exec(db)
            .await
            .map_err(|e| format!("cant delete crew: {}", e))?;
    }

    Ok(format!("total user drop success for ID: {}", user_id))
}