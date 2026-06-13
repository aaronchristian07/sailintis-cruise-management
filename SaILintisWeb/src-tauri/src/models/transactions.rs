use sea_orm::entity::prelude::*;
use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, PartialEq, DeriveEntityModel, Eq, Serialize, Deserialize)]
#[sea_orm(table_name = "transaction")]
pub struct Model {
    #[sea_orm(primary_key)]
    pub transaction_id: i32,
    pub passenger_id: i32,
    pub voyage_id: i32,
    pub category: String,
    pub amount: i32,
    pub transaction_made: DateTimeWithTimeZone,
}

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {
    #[sea_orm(
        belongs_to = "super::passengers::Entity",
        from = "Column::PassengerId",
        to = "super::passengers::Column::Id",
        on_delete = "Cascade"
    )]
    Passengers,
}

impl ActiveModelBehavior for ActiveModel {}
