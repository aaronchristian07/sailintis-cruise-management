use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(Ships::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(Ships::ShipId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(Ships::Name).string_len(255).not_null().unique_key())
                    .col(ColumnDef::new(Ships::PassengerCeiling).integer().not_null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(Voyages::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(Voyages::VoyageId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(Voyages::ShipId).integer().not_null())
                    .col(ColumnDef::new(Voyages::RouteDescription).string_len(512).not_null())
                    .col(ColumnDef::new(Voyages::DepartureDate).date().not_null())
                    .col(ColumnDef::new(Voyages::ArrivalDate).date().not_null())
                    .col(ColumnDef::new(Voyages::Status).string_len(64).not_null().default("scheduled"))
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk-voyage-ship_id")
                            .from(Voyages::Table, Voyages::ShipId)
                            .to(Ships::Table, Ships::ShipId)
                            .on_delete(ForeignKeyAction::Restrict),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(EmergencyReports::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(EmergencyReports::ReportId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(EmergencyReports::Title).string_len(255).not_null())
                    .col(ColumnDef::new(EmergencyReports::Description).text().not_null())
                    .col(ColumnDef::new(EmergencyReports::Status).string_len(64).not_null().default("open"))
                    .col(ColumnDef::new(EmergencyReports::SubmittedByCrewId).integer().not_null())
                    .col(ColumnDef::new(EmergencyReports::ReviewedByCrewId).integer().null())
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk-emergency_report-submitted_by")
                            .from(EmergencyReports::Table, EmergencyReports::SubmittedByCrewId)
                            .to(CrewMembers::Table, CrewMembers::Id)
                            .on_delete(ForeignKeyAction::Restrict),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(DepartmentPerformanceReports::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(DepartmentPerformanceReports::ReportId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(DepartmentPerformanceReports::DepartmentName).string_len(255).not_null())
                    .col(ColumnDef::new(DepartmentPerformanceReports::Problem).text().not_null())
                    .col(ColumnDef::new(DepartmentPerformanceReports::Solution).text().not_null())
                    .col(ColumnDef::new(DepartmentPerformanceReports::ExpectedOutcome).text().not_null())
                    .col(ColumnDef::new(DepartmentPerformanceReports::SubmittedByCrewId).integer().not_null())
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk-dept_perf_report-submitted_by")
                            .from(DepartmentPerformanceReports::Table, DepartmentPerformanceReports::SubmittedByCrewId)
                            .to(CrewMembers::Table, CrewMembers::Id)
                            .on_delete(ForeignKeyAction::Restrict),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(VoyagePassengers::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(VoyagePassengers::PassengerId).integer().not_null())
                    .col(ColumnDef::new(VoyagePassengers::VoyageId).integer().not_null())
                    .primary_key(
                        Index::create()
                            .name("pk-voyage-passengers")
                            .col(VoyagePassengers::PassengerId)
                            .col(VoyagePassengers::VoyageId)
                    )
                    .to_owned()
            ).await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.drop_table(Table::drop().table(DepartmentPerformanceReports::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(EmergencyReports::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(Voyages::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(Ships::Table).to_owned()).await?;
        Ok(())
    }
}

#[derive(DeriveIden)]
enum Ships {
    Table,
    ShipId,
    Name,
    PassengerCeiling,
}

#[derive(DeriveIden)]
enum Voyages {
    Table,
    VoyageId,
    ShipId,
    RouteDescription,
    DepartureDate,
    ArrivalDate,
    Status,
}

#[derive(DeriveIden)]
enum EmergencyReports {
    Table,
    ReportId,
    Title,
    Description,
    Status,
    SubmittedByCrewId,
    ReviewedByCrewId,
}

#[derive(DeriveIden)]
enum DepartmentPerformanceReports {
    Table,
    ReportId,
    DepartmentName,
    Problem,
    Solution,
    ExpectedOutcome,
    SubmittedByCrewId,
}

#[derive(DeriveIden)]
enum CrewMembers {
    Table,
    Id,
}

#[derive(DeriveIden)]
enum VoyagePassengers {
    Table,
    PassengerId,
    VoyageId,
}