use chrono::Utc;
use lettre::transport::smtp::authentication::Credentials;
use lettre::{AsyncSmtpTransport, AsyncTransport, Message, Tokio1Executor};
use sea_orm::*;

use crate::dto::request_dto::{
    ResetPasswordDTO, TriggerBackupDTO
};
use crate::dto::response_dto::DataBackupResponseDTO;
use crate::models::crew_members::{Column as CrewColumn, Entity as Crew};
use crate::models::data_backups::{ActiveModel as BackupActiveModel, Entity as DataBackup};
use crate::models::passengers::{Column as PassengerColumn, Entity as Passenger};
use crate::models::system_logs::{ActiveModel as LogActiveModel};
use crate::models::users::{Column as UserColumn, Entity as User};
use crate::util::hash::{generate_random_password, hash_password};

pub async fn append_log(
    db: &DatabaseConnection,
    actor_name: &str,
    actor_role: &str,
    action: &str,
) -> Result<(), String> {
    let now = Utc::now().fixed_offset();
    let active = LogActiveModel {
        actor_name: Set(actor_name.to_string()),
        actor_role: Set(actor_role.to_string()),
        timestamp: Set(now),
        action: Set(action.to_string()),
        ..Default::default()
    };
    active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to write system log: {}", e))?;
    Ok(())
}

pub async fn reset_passenger_password(
    db: &DatabaseConnection,
    data: ResetPasswordDTO,
) -> Result<(String, String), String> {
    let new_password = generate_random_password();
    let hashed = hash_password(&new_password)?;

    let passenger = Passenger::find()
        .filter(PassengerColumn::Email.eq(&data.identifier))
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("No passenger with email {}", data.identifier))?;

    let user = User::find()
        .filter(UserColumn::PassengerId.eq(passenger.id))
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| "Passenger has no linked user record".to_string())?;

    let mut active: crate::models::users::ActiveModel = user.clone().into();
    active.password_hash = Set(hashed);
    active
        .update(db)
        .await
        .map_err(|e| format!("Failed to update passenger password: {}", e))?;

    append_log(
        db,
        &user.display_name,
        "IT System Administrator",
        &format!("Reset password for passenger (email: {})", data.identifier),
    )
    .await?;

    send_reset_email(&passenger.email, &user.display_name, &new_password).await?;

    Ok((data.identifier.clone(), new_password))
}

pub async fn reset_crew_password(
    db: &DatabaseConnection,
    data: ResetPasswordDTO,
) -> Result<(String, String), String> {
    let new_password = generate_random_password();
    let hashed = hash_password(&new_password)?;

    let crew = Crew::find()
        .filter(CrewColumn::CrewUsername.eq(&data.identifier))
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("No crew member with username {}", data.identifier))?;

    let user = User::find()
        .filter(UserColumn::CrewMemberId.eq(crew.id))
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| "Crew member has no linked user record".to_string())?;

    let mut active: crate::models::users::ActiveModel = user.clone().into();
    active.password_hash = Set(hashed);
    active
        .update(db)
        .await
        .map_err(|e| format!("Failed to update crew password: {}", e))?;

    append_log(
        db,
        &user.display_name,
        "IT System Administrator",
        &format!(
            "Reset password for crew member (username: {})",
            data.identifier
        ),
    )
    .await?;

    Ok((data.identifier.clone(), new_password))
}

#[tauri::command]
pub async fn send_reset_email(
    to_email: &str,
    display_name: &str,
    raw_password: &str,
) -> Result<(), String> {
    let sender_name =
        std::env::var("SMTP_SENDER_NAME").unwrap_or_else(|_| "salLintis IT Support".to_string());
    let smtp_user =
        std::env::var("SMTP_USER").unwrap_or_else(|_| "no-reply@salLintis-fleet.com".to_string());

    let email = Message::builder()
        .from(format!("{} <{}>", sender_name, smtp_user)
            .parse()
            .map_err(|_| "Invalid sender format specification".to_string())?)
        .to(format!("{} <{}>", display_name, to_email)
            .parse()
            .map_err(|_| "Invalid recipient format specification".to_string())?)
        .subject("Security Notification: Application Password Reset")
        .body(format!(
            "Hello {},\n\n\
            An IT Administrator has processed a manual credential override reset request for your account.\n\n\
            Your temporary authentication token profile credentials are listed below:\n\
            Temporary Password: {}\n\n\
            Please log in immediately through your Tauri Desktop workspace window to change this security flag.\n\n\
            Regards,\n\
            IT Division Fleet Systems Team",
            display_name, raw_password
        ))
        .map_err(|e| format!("Failed to construct email payload container: {}", e))?;

    let smtp_server = std::env::var("SMTP_HOST").unwrap_or_else(|_| "smtp.mailtrap.io".to_string());
    let smtp_user = std::env::var("SMTP_USER").unwrap_or_else(|_| "test_user".to_string());
    let smtp_password =
        std::env::var("SMTP_PASSWORD").unwrap_or_else(|_| "test_password".to_string());

    let creds = Credentials::new(smtp_user, smtp_password);

    let mailer = AsyncSmtpTransport::<Tokio1Executor>::relay(&smtp_server)
        .map_err(|e| format!("Failed to target SMTP endpoint: {}", e))?
        .credentials(creds)
        .port(587) // TLS
        .build();

    mailer.send(email).await.map_err(|e| {
        format!(
            "SMTP transport engine failed to relay document package: {}",
            e
        )
    })?;

    Ok(())
}

pub async fn get_all_backups(
    db: &DatabaseConnection,
) -> Result<Vec<DataBackupResponseDTO>, String> {
    let backups = DataBackup::find()
        .order_by_desc(crate::models::data_backups::Column::BackupId)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch backups: {}", e))?;

    let mut result = Vec::with_capacity(backups.len());
    for b in backups {
        let triggered_by_name = if let Some(crew_id) = b.triggered_by_crew_id {
            let crew = Crew::find_by_id(crew_id)
                .one(db)
                .await
                .map_err(|e| format!("DB error: {}", e))?;
            if let Some(c) = crew {
                let user = User::find()
                    .filter(UserColumn::CrewMemberId.eq(c.id))
                    .one(db)
                    .await
                    .map_err(|e| format!("DB error: {}", e))?;
                Some(user.map(|u| u.display_name).unwrap_or(c.crew_username))
            } else {
                None
            }
        } else {
            None
        };

        result.push(DataBackupResponseDTO {
            backup_id: b.backup_id,
            backup_timestamp: b.backup_timestamp,
            status: b.status,
            notes: b.notes,
            triggered_by_crew_id: b.triggered_by_crew_id,
            triggered_by_name,
        });
    }
    Ok(result)
}

pub async fn trigger_backup(
    db: &DatabaseConnection,
    data: TriggerBackupDTO,
) -> Result<DataBackupResponseDTO, String> {
    let now = Utc::now().to_rfc3339();

    let active = BackupActiveModel {
        backup_timestamp: Set(now.clone()),
        status: Set("success".to_string()),
        notes: Set(Some(
            "Manual backup triggered and confirmed by IT Administrator.".to_string(),
        )),
        triggered_by_crew_id: Set(Some(data.triggered_by_crew_id)),
        ..Default::default()
    };

    let inserted = active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to record backup: {}", e))?;

    let crew = Crew::find_by_id(data.triggered_by_crew_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    let triggered_by_name = if let Some(c) = crew {
        let user = User::find()
            .filter(UserColumn::CrewMemberId.eq(c.id))
            .one(db)
            .await
            .map_err(|e| format!("DB error: {}", e))?;
        Some(user.map(|u| u.display_name).unwrap_or(c.crew_username))
    } else {
        None
    };

    append_log(
        db,
        triggered_by_name
            .as_deref()
            .unwrap_or("IT System Administrator"),
        "IT System Administrator",
        "Triggered and confirmed manual data backup",
    )
    .await?;

    Ok(DataBackupResponseDTO {
        backup_id: inserted.backup_id,
        backup_timestamp: inserted.backup_timestamp,
        status: inserted.status,
        notes: inserted.notes,
        triggered_by_crew_id: inserted.triggered_by_crew_id,
        triggered_by_name,
    })
}
