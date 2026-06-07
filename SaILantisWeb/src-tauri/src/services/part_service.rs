use sea_orm::*;
use crate::{dto::response_dto::GetPartResponseDTO, entities::parts::{self, PartCondition}};

pub struct PartService;

impl PartService {
    pub async fn get_all_parts(db: &DatabaseConnection) -> Result<Vec<GetPartResponseDTO>, DbErr> {
        let parts = parts::Entity::find()
            .order_by_asc(parts::Column::Name)
            .all(db)
            .await?;

        Ok(parts
            .into_iter()
            .map(|p| GetPartResponseDTO {
                part_id: p.id,
                part_name: p.name,
                inventory_count: p.inventory_count,
                condition: p.condition,
            })
            .collect())
    }

    pub async fn get_unique_part_names(db: &DatabaseConnection) -> Result<Vec<String>, DbErr> {
        let part_names = parts::Entity::find()
            .select_only()
            .column(parts::Column::Name)
            .distinct()
            .order_by_asc(parts::Column::Name)
            .into_tuple::<String>()
            .all(db)
            .await?;

        Ok(part_names)
    }
}