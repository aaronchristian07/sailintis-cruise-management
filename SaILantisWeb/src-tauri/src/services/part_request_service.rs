use sea_orm::*;
use crate::dto::{request_dto::CreatePartsRequestDTO, response_dto::{PartsRequestResponseDTO}};
use crate::entities::{parts, parts_requests};

pub struct PartRequestService;

impl PartRequestService {
    pub async fn get_requests_by_crew(
        db: &DatabaseConnection, 
        crew_id: i32
    ) -> Result<Vec<PartsRequestResponseDTO>, DbErr> {
        let results = parts_requests::Entity::find()
            .filter(parts_requests::Column::CrewId.eq(crew_id))
            .find_also_related(parts::Entity)
            .all(db)
            .await?;

        let mut dtos = Vec::new();
        for (req, related_part) in results {
            if let Some(part) = related_part {
                dtos.push(PartsRequestResponseDTO {
                    request_id: req.id,
                    location: req.location,
                    severity: req.severity,
                    status: req.status,
                    parts_name: part.name,
                    parts_condition: part.condition,
                });
            }
        }

        Ok(dtos)
    }

    pub async fn create_request(
        db: &DatabaseConnection, 
        data: CreatePartsRequestDTO
    ) -> Result<parts_requests::Model, DbErr> {
        let new_request = parts_requests::ActiveModel {
            location: Set(data.location),
            severity: Set(data.severity),
            status: Set("Unprocessed".to_owned()),
            parts_id: Set(data.parts_id),
            crew_id: Set(data.crew_id),
            ..Default::default()
        };

        new_request.insert(db).await
    }
}