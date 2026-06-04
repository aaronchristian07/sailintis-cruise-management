use sea_orm::{ColumnTrait, DatabaseConnection, DbErr, EntityTrait, QueryFilter, Set};
use sqlx::types::Uuid;
use crate::{ SessionUser};
use crate::models::users::{ActiveModel as UserActiveModel, Column as UserColumn, Entity as User, Model as UserModel};
use crate::models::passengers::{ActiveModel as PassengerActiveModel, Column as PassengerColumn, Entity as Passenger};
use crate::models::crew_members::{ActiveModel as CrewActiveModel, Column as CrewColumn, Entity as Crew};
use crate::models::roles::{Entity as Role};
use crate::dto::request_dto::{LoginCredentialsDTO, PassengerRegisterDTO, CrewCreateDTO};
use crate::util::hash::{hash_password, verify_password};

pub async fn read_all(db: &DatabaseConnection) -> Result<Vec<UserModel>, DbErr> {
    User::find().all(db).await
}

pub async fn read_by_id(db: &DatabaseConnection, id: Uuid) -> Result<Option<UserModel>, DbErr> {
    User::find_by_id(id).one(db).await
}

pub async fn login_crew(db: &DatabaseConnection, data: LoginCredentialsDTO) -> Result<Option<SessionUser>, String> {
    let result = User::find()
        .filter(UserColumn::UserType.eq("crew_member"))
        .find_also_related(Crew)
        .filter(CrewColumn::CrewUsername.eq(data.credential))
        .find_also_related(Role)
        .one(db)
        .await
        .map_err(|e| format!("invalid crew credentials: {}", e))?;

    let (user, crew, role) = match result {
        Some((user, Some(crew), Some(role))) => (
            user, crew, role
        ),
            Some((_, None, None)) => {
            println!("user found / no crew / no role");
            return Ok(None);
        },
            Some((_, None, Some(_))) => {
            println!("user found / no crew / role found");
            return Ok(None);
        },
            Some((_, _, None)) => {
            println!("user found / crew found / no role");
            return Ok(None);
        }
        None => return Ok(None),
    };
    
    let is_password_correct = verify_password(&data.password, &user.password_hash)?;

    if is_password_correct {
        let session_user = SessionUser {
            id: user.id,
            display_name: user.display_name,
            user_type: user.user_type,
            profile_picture: user.profile_picture,
            role_id: user.role_id,
            role_name: role.name,
            passenger: None,
            crew: Some(crate::CrewProfile {
                id: crew.id,
                crew_username: crew.crew_username,
            })
        };
        Ok(Some(session_user))
    } else {
        Ok(None) 
    }
}

pub async fn login_passenger(db: &DatabaseConnection, data: LoginCredentialsDTO) -> Result<Option<SessionUser>, String> {
    let result = User::find()
        .filter(UserColumn::UserType.eq("passenger"))
        .find_also_related(Passenger)
        .filter(PassengerColumn::Email.eq(data.credential))
        .find_also_related(Role)
        .one(db)
        .await
        .map_err(|e| format!("invalid passenger credentials: {}", e))?;

    // let (user, passenger) = match result {
    let (user, passenger, role) = match result {
        Some((user, Some(passenger), Some(role))) => {
            println!("is vip?: {}", passenger.is_vip);
            (
                user, passenger, role
            )
        },
            Some((_, None, None)) => {
            println!("user found / no passenger / no role");
            return Ok(None);
        },
            Some((_, None, Some(_))) => {
            println!("user found / no passenger / role found");
            return Ok(None);
        },
            Some((_, _, None)) => {
            println!("user found / passenger found / no role");
            return Ok(None);
        }
        None => return Ok(None),
    };
    
    let is_password_correct = verify_password(&data.password, &user.password_hash)?;

    if is_password_correct {
        let session_user = SessionUser {
            id: user.id,
            display_name: user.display_name,
            user_type: user.user_type,
            profile_picture: user.profile_picture,
            role_id: user.role_id,
            role_name: role.name,
            passenger: Some(crate::PassengerProfile {
                id: passenger.id,
                email: passenger.email,
                is_vip: passenger.is_vip
            }),
            crew: None
        };
        Ok(Some(session_user))
    } else {
        Ok(None) 
    }
}