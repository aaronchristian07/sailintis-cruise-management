use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(RestrictedAreas::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(RestrictedAreas::AreaId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(RestrictedAreas::Name).string_len(255).not_null())
                    .col(ColumnDef::new(RestrictedAreas::DeckNumber).integer().not_null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(AreaOccupancy::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(AreaOccupancy::OccupancyId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(AreaOccupancy::AreaId).integer().not_null())
                    .col(
                        ColumnDef::new(AreaOccupancy::CurrentCount)
                            .integer()
                            .not_null()
                            .default(0),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_area_occupancy_area")
                            .from(AreaOccupancy::Table, AreaOccupancy::AreaId)
                            .to(RestrictedAreas::Table, RestrictedAreas::AreaId)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(IncidentReports::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(IncidentReports::IncidentId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(IncidentReports::Description).text().not_null())
                    .col(ColumnDef::new(IncidentReports::PassengerId).integer().not_null())
                    .col(ColumnDef::new(IncidentReports::ReportedBy).integer().not_null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(PassengerBlacklist::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(PassengerBlacklist::BlacklistId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(PassengerBlacklist::PassengerId).integer().not_null())
                    .col(ColumnDef::new(PassengerBlacklist::Reason).text().not_null())
                    .col(ColumnDef::new(PassengerBlacklist::AddedBy).integer().not_null())
                    .index(
                        Index::create()
                            .name("uq_blacklist_passenger")
                            .unique()
                            .col(PassengerBlacklist::PassengerId),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(MisconductCases::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(MisconductCases::CaseId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(MisconductCases::IncidentReportId).integer().not_null())
                    .col(ColumnDef::new(MisconductCases::Description).text().not_null())
                    .col(
                        ColumnDef::new(MisconductCases::IsVerified)
                            .boolean()
                            .not_null()
                            .default(false),
                    )
                    .col(ColumnDef::new(MisconductCases::VerifiedBy).integer().null())
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_misconduct_incident")
                            .from(MisconductCases::Table, MisconductCases::IncidentReportId)
                            .to(IncidentReports::Table, IncidentReports::IncidentId)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(SecurityAlerts::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(SecurityAlerts::AlertId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(SecurityAlerts::AreaId).integer().not_null())
                    .col(ColumnDef::new(SecurityAlerts::Message).text().not_null())
                    .col(ColumnDef::new(SecurityAlerts::SentBy).integer().not_null())
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_security_alert_area")
                            .from(SecurityAlerts::Table, SecurityAlerts::AreaId)
                            .to(RestrictedAreas::Table, RestrictedAreas::AreaId)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.drop_table(Table::drop().table(SecurityAlerts::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(MisconductCases::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(PassengerBlacklist::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(IncidentReports::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(AreaOccupancy::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(RestrictedAreas::Table).to_owned()).await?;
        Ok(())
    }
}

#[derive(DeriveIden)]
enum RestrictedAreas {
    Table,
    AreaId,
    Name,
    DeckNumber,
}

#[derive(DeriveIden)]
enum AreaOccupancy {
    Table,
    OccupancyId,
    AreaId,
    CurrentCount,
}

#[derive(DeriveIden)]
enum IncidentReports {
    Table,
    IncidentId,
    Description,
    PassengerId,
    ReportedBy,
}

#[derive(DeriveIden)]
enum PassengerBlacklist {
    Table,
    BlacklistId,
    PassengerId,
    Reason,
    AddedBy,
}

#[derive(DeriveIden)]
enum MisconductCases {
    Table,
    CaseId,
    IncidentReportId,
    Description,
    IsVerified,
    VerifiedBy,
}

#[derive(DeriveIden)]
enum SecurityAlerts {
    Table,
    AlertId,
    AreaId,
    Message,
    SentBy,
}
