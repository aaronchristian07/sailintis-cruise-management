use sea_orm::*;
use crate::{dto::{request_dto::{CreatePartsRequestDTO, UpdatePartsRequestDTO}, response_dto::PartsRequestResponseDTO}, entities::parts_requests::Status};
use crate::entities::{parts, parts_requests, crew_members};

pub struct PartRequestService;

impl PartRequestService {
    pub async fn get_all_requests(db: &DatabaseConnection) -> Result<Vec<PartsRequestResponseDTO>, DbErr> {
        let results = parts_requests::Entity::find()
            .find_also_related(parts::Entity) 
            .find_also_related(crew_members::Entity) 
            .order_by_desc(parts::Column::Name)
            .all(db)
            .await?;

        let requests = results
            .into_iter()
            .filter_map(|(req, related_part, related_crew)| {
                let crew_username = related_crew
                    .map(|c| c.crew_username)
                    .unwrap_or_else(|| String::from("Unknown"));

                related_part.map(|part| PartsRequestResponseDTO {
                    request_id: req.id,
                    location: req.location,
                    severity: req.severity,
                    status: req.status,
                    parts_name: part.name,
                    parts_condition: part.condition,
                    crew_username: crew_username,
                })
            })
            .collect();

        Ok(requests)
    }

    pub async fn get_requests_by_crew(
        db: &DatabaseConnection, 
        crew_id: i32
    ) -> Result<Vec<PartsRequestResponseDTO>, DbErr> {
        let results = parts_requests::Entity::find()
            .filter(parts_requests::Column::CrewId.eq(crew_id))
            .find_also_related(parts::Entity)
            .find_also_related(crew_members::Entity)
            .all(db)
            .await?;

        let mut dtos = Vec::new();
        
        for (req, related_part, related_crew) in results {
            if let Some(part) = related_part {
                
                let crew_username = related_crew
                    .map(|c| c.crew_username)
                    .unwrap_or_else(|| String::from("Unknown"));

                dtos.push(PartsRequestResponseDTO {
                    request_id: req.id,
                    location: req.location,
                    severity: req.severity,
                    status: req.status,
                    parts_name: part.name,
                    parts_condition: part.condition,
                    crew_username: crew_username,
                });
            }
        }

        Ok(dtos)
    }

    pub async fn create_request(
        db: &DatabaseConnection, 
        data: CreatePartsRequestDTO
    ) -> Result<parts_requests::Model, String> {
        let new_request = parts_requests::ActiveModel {
            location: Set(data.location),
            severity: Set(data.severity),
            status: Set(Status::from_str("Unprocessed")),
            parts_id: Set(data.parts_id),
            crew_id: Set(data.crew_id),
            ..Default::default()
        };

        new_request.insert(db).await
            .map_err(|e| format!("Insert new request fail: {}", e))
    }

    pub async fn update_status(
        db: &DatabaseConnection,
        data: UpdatePartsRequestDTO
    ) -> Result<String, String> {
        let parsed_status = Status::from_str(&data.status);
        println!("parsed_status: {}", &data.status);
    
        let request_item = parts_requests::Entity::find_by_id(data.request_id)
            .one(db)
            .await
            .map_err(|e| e.to_string())?
            .ok_or_else(|| format!("Part request record with ID {} not found", data.request_id))?;
    
        let mut active_item: parts_requests::ActiveModel = request_item.into();
        active_item.status = Set(parsed_status);
    
        active_item.update(db).await.map_err(|e| e.to_string())?;
    
        Ok(format!("successfully updated to {}", &data.status))
    }
}
