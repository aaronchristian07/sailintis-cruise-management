use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(FoodInventory::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(FoodInventory::InventoryId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(FoodInventory::Name).string().not_null())
                    .col(ColumnDef::new(FoodInventory::Category).string().not_null())
                    .col(ColumnDef::new(FoodInventory::Quantity).integer().not_null().default(0))
                    .col(ColumnDef::new(FoodInventory::Unit).string().not_null())
                    .col(ColumnDef::new(FoodInventory::MinThreshold).integer().not_null().default(0))
                    .col(ColumnDef::new(FoodInventory::LastUpdated).timestamp_with_time_zone().not_null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(RestockRequest::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(RestockRequest::RequestId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(RestockRequest::InventoryId).integer().not_null())
                    .col(ColumnDef::new(RestockRequest::RequestedQuantity).integer().not_null())
                    .col(ColumnDef::new(RestockRequest::Status).string().not_null().default("pending"))
                    .col(ColumnDef::new(RestockRequest::RequestedAt).timestamp_with_time_zone().not_null())
                    .col(ColumnDef::new(RestockRequest::RequestedByCrewId).integer().not_null())
                    .foreign_key(
                        ForeignKey::create()
                        .name("fk_restock_inventory")
                        .from(RestockRequest::Table, RestockRequest::InventoryId)
                        .to(FoodInventory::Table, FoodInventory::InventoryId)
                        .on_delete(ForeignKeyAction::Cascade),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_restock_crew")
                            .from(RestockRequest::Table, RestockRequest::RequestedByCrewId)
                            .to(CrewMembers::Table, CrewMembers::Id)
                            .on_delete(ForeignKeyAction::Restrict),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(RestaurantMenu::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(RestaurantMenu::MenuId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(RestaurantMenu::Name).string().not_null())
                    .col(ColumnDef::new(RestaurantMenu::Description).string().not_null())
                    .col(ColumnDef::new(RestaurantMenu::Price).decimal_len(10, 2).not_null())
                    .col(ColumnDef::new(RestaurantMenu::Category).string().not_null())
                    .col(ColumnDef::new(RestaurantMenu::IsVip).boolean().not_null().default(false))
                    .col(ColumnDef::new(RestaurantMenu::IsAvailable).boolean().not_null().default(true))
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(RestaurantTable::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(RestaurantTable::TableId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(RestaurantTable::Location).string().not_null())
                    .col(ColumnDef::new(RestaurantTable::Capacity).integer().not_null())
                    .col(ColumnDef::new(RestaurantTable::IsVip).boolean().not_null().default(false))
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(RestaurantReservation::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(RestaurantReservation::ReservationId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(RestaurantReservation::PassengerId).integer().not_null())
                    .col(ColumnDef::new(RestaurantReservation::ReservationDate).date().not_null())
                    .col(ColumnDef::new(RestaurantReservation::TimeSlot).time().not_null())
                    .col(ColumnDef::new(RestaurantReservation::Location).string().not_null())
                    .col(ColumnDef::new(RestaurantReservation::Status).string().not_null().default("pending"))
                    .col(ColumnDef::new(RestaurantReservation::CreatedAt).timestamp_with_time_zone().not_null())
                    .foreign_key(
                        ForeignKey::create()
                        .name("fk_restaurant_reservation_passenger")
                        .from(RestaurantReservation::Table, RestaurantReservation::PassengerId)
                        .to(Passengers::Table, Passengers::Id)
                        .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
                    
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(ReservationTable::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(ReservationTable::ReservationId).integer().not_null())
                    .col(ColumnDef::new(ReservationTable::TableId).integer().not_null())
                    .primary_key(
                        Index::create()
                            .col(ReservationTable::ReservationId)
                            .col(ReservationTable::TableId),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_res_table_reservation")
                            .from(ReservationTable::Table, ReservationTable::ReservationId)
                            .to(RestaurantReservation::Table, RestaurantReservation::ReservationId)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_res_table_table")
                            .from(ReservationTable::Table, ReservationTable::TableId)
                            .to(RestaurantTable::Table, RestaurantTable::TableId)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.drop_table(Table::drop().table(ReservationTable::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(RestaurantReservation::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(RestaurantTable::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(RestaurantMenu::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(RestockRequest::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(FoodInventory::Table).to_owned()).await?;
        Ok(())
    }
}

#[derive(DeriveIden)]
enum FoodInventory {
    Table,
    InventoryId,
    Name,
    Category,
    Quantity,
    Unit,
    MinThreshold,
    LastUpdated,
}

#[derive(DeriveIden)]
enum RestockRequest {
    Table,
    RequestId,
    InventoryId,
    RequestedQuantity,
    Status,
    RequestedAt,
    RequestedByCrewId,
}

#[derive(DeriveIden)]
enum RestaurantMenu {
    Table,
    MenuId,
    Name,
    Description,
    Price,
    Category,
    IsVip,
    IsAvailable,
}

#[derive(DeriveIden)]
enum RestaurantTable {
    Table,
    TableId,
    Location,
    Capacity,
    IsVip,
}

#[derive(DeriveIden)]
enum RestaurantReservation {
    Table,
    ReservationId,
    PassengerId,
    ReservationDate,
    TimeSlot,
    Location,
    Status,
    CreatedAt,
}

#[derive(DeriveIden)]
enum ReservationTable {
    Table,
    ReservationId,
    TableId,
}

#[derive(Iden)]
enum CrewMembers {
    Table,
    Id,
}

#[derive(Iden)]
enum Passengers {
    Table,
    Id,
}