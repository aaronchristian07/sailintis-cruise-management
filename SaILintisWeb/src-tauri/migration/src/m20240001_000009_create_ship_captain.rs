use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(ShipDashboard::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(ShipDashboard::DashboardId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(ShipDashboard::VoyageId).integer().not_null())
                    .col(ColumnDef::new(ShipDashboard::SpeedKnots).decimal_len(6, 2).not_null())
                    .col(ColumnDef::new(ShipDashboard::EngineTemperatureCelsius).decimal_len(6, 2).not_null())
                    .col(ColumnDef::new(ShipDashboard::FuelLevelPercent).decimal_len(5, 2).not_null())
                    .col(ColumnDef::new(ShipDashboard::RecordedAt).timestamp_with_time_zone().not_null())
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk-dashboard-voyage_id")
                            .from(ShipDashboard::Table, ShipDashboard::VoyageId)
                            .to(Voyages::Table, Voyages::VoyageId)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(RouteWaypoint::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(RouteWaypoint::WaypointId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(RouteWaypoint::VoyageId).integer().not_null())
                    .col(ColumnDef::new(RouteWaypoint::PortName).string_len(255).not_null())
                    .col(ColumnDef::new(RouteWaypoint::SequenceOrder).integer().not_null())
                    .col(ColumnDef::new(RouteWaypoint::ScheduledArrival).timestamp_with_time_zone().not_null())
                    .col(ColumnDef::new(RouteWaypoint::ScheduledDeparture).timestamp_with_time_zone().not_null())
                    .col(ColumnDef::new(RouteWaypoint::Notes).text().null())
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk-waypoint-route_id")
                            .from(RouteWaypoint::Table, RouteWaypoint::VoyageId)
                            .to(Voyages::Table, Voyages::VoyageId)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(EmergencyBroadcast::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(EmergencyBroadcast::BroadcastId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(EmergencyBroadcast::Title).string_len(255).not_null())
                    .col(ColumnDef::new(EmergencyBroadcast::Message).text().not_null())
                    .col(ColumnDef::new(EmergencyBroadcast::BroadcastType).string_len(100).not_null())
                    .col(ColumnDef::new(EmergencyBroadcast::Status).string_len(50).not_null().default("draft"))
                    .col(ColumnDef::new(EmergencyBroadcast::AuthorizedByCrewId).integer().null())
                    .col(ColumnDef::new(EmergencyBroadcast::AuthorizedAt).timestamp_with_time_zone().null())
                    .col(ColumnDef::new(EmergencyBroadcast::CreatedByCrewId).integer().not_null())
                    .col(ColumnDef::new(EmergencyBroadcast::CreatedAt).timestamp_with_time_zone().not_null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(EvacuationOrder::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(EvacuationOrder::OrderId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(EvacuationOrder::Reason).text().not_null())
                    .col(ColumnDef::new(EvacuationOrder::Status).string_len(50).not_null().default("initiated"))
                    .col(ColumnDef::new(EvacuationOrder::AuthorizedByCrewId).integer().not_null())
                    .col(ColumnDef::new(EvacuationOrder::IssuedAt).timestamp_with_time_zone().not_null())
                    .col(ColumnDef::new(EvacuationOrder::CompletedAt).timestamp_with_time_zone().null())
                    .col(ColumnDef::new(EvacuationOrder::Notes).text().null())
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.drop_table(Table::drop().table(EmergencyBroadcast::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(RouteWaypoint::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(ShipDashboard::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(EvacuationOrder::Table).to_owned()).await?;
        Ok(())
    }
}

#[derive(DeriveIden)]
enum ShipDashboard {
    Table,
    DashboardId,
    VoyageId,
    SpeedKnots,
    EngineTemperatureCelsius,
    FuelLevelPercent,
    RecordedAt,
}

#[derive(DeriveIden)]
enum RouteWaypoint {
    Table,
    WaypointId,
    VoyageId,
    PortName,
    SequenceOrder,
    ScheduledArrival,
    ScheduledDeparture,
    Notes,
}

#[derive(DeriveIden)]
enum EmergencyBroadcast {
    Table,
    BroadcastId,
    Title,
    Message,
    BroadcastType,
    Status,
    AuthorizedByCrewId,
    AuthorizedAt,
    CreatedByCrewId,
    CreatedAt,
}


#[derive(DeriveIden)]
enum EvacuationOrder {
    Table,
    OrderId,
    Reason,
    Status,
    AuthorizedByCrewId,
    IssuedAt,
    CompletedAt,
    Notes,
}

#[derive(DeriveIden)]
enum Voyages {
    Table,
    VoyageId,
}