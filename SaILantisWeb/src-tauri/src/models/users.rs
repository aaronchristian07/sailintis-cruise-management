use sea_orm::entity::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Clone, Debug, PartialEq, Eq, DeriveEntityModel, Serialize, Deserialize)]
#[sea_orm(table_name = "users")]
pub struct Model {
    #[sea_orm(primary_key)]
    pub id: Uuid,
    pub password_hash: String,
    pub display_name: String,
    pub profile_picture: Option<String>,
    pub user_type: String,
    pub role_id: i32,
    pub is_active: bool,
    #[sea_orm(unique)]
    pub passenger_id: Option<i32>,
    #[sea_orm(unique)]
    pub crew_member_id: Option<i32>,
}

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {
    #[sea_orm(
        belongs_to = "super::roles::Entity",
        from = "Column::RoleId",
        to = "super::roles::Column::Id"
    )]
    Roles,
    #[sea_orm(
        belongs_to = "super::passengers::Entity",
        from = "Column::PassengerId",
        to = "super::passengers::Column::Id",
        on_delete = "Cascade"
    )]
    Passengers,
    #[sea_orm(
        belongs_to = "super::crew_members::Entity",
        from = "Column::CrewMemberId",
        to = "super::crew_members::Column::Id",
        on_delete = "Cascade"
    )]
    CrewMembers,
}

impl Related<super::roles::Entity> for Entity {
    fn to() -> RelationDef { Relation::Roles.def() }
}
impl Related<super::passengers::Entity> for Entity {
    fn to() -> RelationDef { Relation::Passengers.def() }
}
impl Related<super::crew_members::Entity> for Entity {
    fn to() -> RelationDef { Relation::CrewMembers.def() }
}

impl ActiveModelBehavior for ActiveModel {}