use sea_orm::*;

use crate::dto::request_dto::{CreateItRequestDTO, UpdateItRequestStatusDTO};
use crate::dto::response_dto::ItRequestResponseDTO;
use crate::models::crew_members::Entity as Crew;
use crate::models::it_requests::{
    ActiveModel as ItRequestActiveModel, Column as ItRequestColumn, Entity as ItRequest,
};
use crate::models::users::{Column as UserColumn, Entity as User};
use crate::services::system_log_service::append_log;

pub async fn get_all_requests(
    db: &DatabaseConnection,
) -> Result<Vec<ItRequestResponseDTO>, String> {
    let requests = ItRequest::find()
        .order_by_asc(ItRequestColumn::RequestId)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch IT requests: {}", e))?;

    let mut result = Vec::with_capacity(requests.len());
    for req in requests {
        let crew = Crew::find_by_id(req.submitted_by_crew_id)
            .one(db)
            .await
            .map_err(|e| format!("DB error: {}", e))?;

        let submitted_by_name = if let Some(c) = crew {
            let user = User::find()
                .filter(UserColumn::CrewMemberId.eq(c.id))
                .one(db)
                .await
                .map_err(|e| format!("DB error: {}", e))?;
            user.map(|u| u.display_name)
                .unwrap_or_else(|| c.crew_username.clone())
        } else {
            "Unknown".to_string()
        };

        result.push(ItRequestResponseDTO {
            request_id: req.request_id,
            submitted_by_crew_id: req.submitted_by_crew_id,
            submitted_by_name,
            category: req.category,
            description: req.description,
            status: req.status,
            resolution: req.resolution,
        });
    }
    Ok(result)
}

pub async fn create_request(
    db: &DatabaseConnection,
    data: CreateItRequestDTO,
) -> Result<ItRequestResponseDTO, String> {
    let active = ItRequestActiveModel {
        submitted_by_crew_id: Set(data.submitted_by_crew_id),
        category: Set(data.category.clone()),
        description: Set(data.description.clone()),
        status: Set("open".to_string()),
        resolution: Set(None),
        ..Default::default()
    };
    let inserted = active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to create IT request: {}", e))?;

    let crew = Crew::find_by_id(data.submitted_by_crew_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    let submitted_by_name = if let Some(c) = crew {
        let user = User::find()
            .filter(UserColumn::CrewMemberId.eq(c.id))
            .one(db)
            .await
            .map_err(|e| format!("DB error: {}", e))?;
        user.map(|u| u.display_name)
            .unwrap_or_else(|| c.crew_username.clone())
    } else {
        "Unknown".to_string()
    };

    append_log(
        db,
        &submitted_by_name,
        "Crew",
        &format!(
            "Submitted IT request [{}]: {}",
            data.category,
            &data.description[..data.description.len().min(60)]
        ),
    )
    .await?;

    Ok(ItRequestResponseDTO {
        request_id: inserted.request_id,
        submitted_by_crew_id: inserted.submitted_by_crew_id,
        submitted_by_name,
        category: inserted.category,
        description: inserted.description,
        status: inserted.status,
        resolution: inserted.resolution,
    })
}

pub async fn update_request_status(
    db: &DatabaseConnection,
    data: UpdateItRequestStatusDTO,
) -> Result<ItRequestResponseDTO, String> {
    let record = ItRequest::find_by_id(data.request_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("IT request {} not found", data.request_id))?;

    let mut active: ItRequestActiveModel = record.clone().into();
    active.status = Set(data.status.clone());
    if let Some(ref res) = data.resolution {
        active.resolution = Set(Some(res.clone()));
    }
    let updated = active
        .update(db)
        .await
        .map_err(|e| format!("Failed to update IT request: {}", e))?;

    append_log(
        db,
        "IT System Administrator",
        "IT System Administrator",
        &format!(
            "Updated IT request #{} status to '{}'",
            data.request_id, data.status
        ),
    )
    .await?;

    let crew = Crew::find_by_id(updated.submitted_by_crew_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    let submitted_by_name = if let Some(c) = crew {
        let user = User::find()
            .filter(UserColumn::CrewMemberId.eq(c.id))
            .one(db)
            .await
            .map_err(|e| format!("DB error: {}", e))?;
        user.map(|u| u.display_name)
            .unwrap_or_else(|| c.crew_username.clone())
    } else {
        "Unknown".to_string()
    };

    Ok(ItRequestResponseDTO {
        request_id: updated.request_id,
        submitted_by_crew_id: updated.submitted_by_crew_id,
        submitted_by_name,
        category: updated.category,
        description: updated.description,
        status: updated.status,
        resolution: updated.resolution,
    })
}

pub async fn delete_request(db: &DatabaseConnection, request_id: i32) -> Result<(), String> {
    let record = ItRequest::find_by_id(request_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("IT request {} not found", request_id))?;

    record
        .delete(db)
        .await
        .map_err(|e| format!("Failed to delete IT request: {}", e))?;

    append_log(
        db,
        "IT System Administrator",
        "IT System Administrator",
        &format!("Deleted IT request #{}", request_id),
    )
    .await?;

    Ok(())
}
