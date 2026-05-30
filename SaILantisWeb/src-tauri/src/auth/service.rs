use sea_orm::{ActiveModelTrait, ColumnTrait, DatabaseConnection, DbErr, EntityTrait, QueryFilter, Set};
use crate::auth::user::{ActiveModel as UserActiveModel, Column, Entity as User, Model as UserModel};
use crate::auth::hash::{hash_password, verify_password};

pub async fn create(db: &DatabaseConnection, name: String, password: String, phone_number: String) -> Result<UserModel, String> {
    let hashed_password = hash_password(&password)?;
    let active_user = UserActiveModel {
        username: Set(name),
        password: Set(hashed_password),
        phone_number: Set(phone_number),
        ..Default::default()
    };
    active_user.insert(db)
        .await
        .map_err(|e| format!("insert failed: {}", e))
}

pub async fn read_all(db: &DatabaseConnection) -> Result<Vec<UserModel>, DbErr> {
    User::find().all(db).await
}

pub async fn read_by_id(db: &DatabaseConnection, id: i32) -> Result<Option<UserModel>, DbErr> {
    User::find_by_id(id).one(db).await
}

pub async fn read_by_credentials(db: &DatabaseConnection, username: String, password: String) -> Result<Option<UserModel>, String> {
    let user_option = User::find()
        .filter(Column::Username.eq(username))
        .one(db)
        .await
        .map_err(|e| format!("read_by_credentials error: {}", e))?;

    let user = match user_option {
        Some(u) => u,
        None => return Ok(None),
    };

    let is_password_correct = verify_password(&password, &user.password)?;

    if is_password_correct {
        Ok(Some(user))
    } else {
        Ok(None) 
    }
}

pub async fn update_phone_number(db: &DatabaseConnection, id: i32, new_phone_number: String) -> Result<UserModel, DbErr> {
    let user = User::find_by_id(id)
        .one(db)
        .await?
        .ok_or_else(|| DbErr::RecordNotFound("User matching ID not found".to_owned()))?;

    let mut active_user: UserActiveModel = user.into();
    active_user.phone_number = Set(new_phone_number);
    active_user.update(db).await
}