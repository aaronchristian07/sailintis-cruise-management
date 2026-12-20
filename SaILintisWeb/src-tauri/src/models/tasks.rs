use sea_orm::entity::prelude::*;
use serde::{Deserialize, Serialize};
use chrono::{NaiveDate, NaiveTime};

#[derive(Clone, Debug, PartialEq, DeriveEntityModel, Eq, Serialize, Deserialize)]
#[sea_orm(table_name = "tasks")]
pub struct Model {
    #[sea_orm(primary_key)]
    pub id: i32,
    pub name: String,
    pub description: Option<String>,
    pub date: NaiveDate,
    pub time: NaiveTime,
    pub crew_id: Option<i32>,
}

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {
    #[sea_orm(
        belongs_to = "super::crew_members::Entity",
        from = "Column::CrewId",
        to = "super::crew_members::Column::Id",
        on_update = "NoAction",
        on_delete = "Restrict"
    )]
    CrewMembers,
}

impl ActiveModelBehavior for ActiveModel {}