use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(CleaningSchedule::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(CleaningSchedule::ScheduleId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(CleaningSchedule::CabinNumber).string().not_null())
                    .col(ColumnDef::new(CleaningSchedule::ServiceType).string().not_null())
                    .col(ColumnDef::new(CleaningSchedule::ScheduledDate).date().not_null())
                    .col(ColumnDef::new(CleaningSchedule::Notes).string().null())
                    .col(
                        ColumnDef::new(CleaningSchedule::CreatedAt)
                            .timestamp_with_time_zone()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(CleaningSchedule::UpdatedAt)
                            .timestamp_with_time_zone()
                            .not_null(),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(StaffScheduleAssignment::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(StaffScheduleAssignment::AssignmentId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(StaffScheduleAssignment::ScheduleId).integer().not_null())
                    .col(ColumnDef::new(StaffScheduleAssignment::CrewId).integer().not_null())
                    .col(ColumnDef::new(StaffScheduleAssignment::AssignedAt).timestamp_with_time_zone().not_null())
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_assignment_schedule")
                            .from(StaffScheduleAssignment::Table, StaffScheduleAssignment::ScheduleId)
                            .to(CleaningSchedule::Table, CleaningSchedule::ScheduleId)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(RoomStatus::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(RoomStatus::RoomStatusId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(RoomStatus::CabinNumber).string().not_null().unique_key())
                    .col(ColumnDef::new(RoomStatus::Status).string().not_null())
                    .col(ColumnDef::new(RoomStatus::AssignedCrewId).integer().null())
                    .col(ColumnDef::new(RoomStatus::UpdatedAt).timestamp_with_time_zone().not_null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(LinenInventory::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(LinenInventory::LinenId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(LinenInventory::ItemName).string().not_null().unique_key())
                    .col(ColumnDef::new(LinenInventory::Quantity).integer().not_null().default(0))
                    .col(ColumnDef::new(LinenInventory::LowStockThreshold).integer().not_null().default(10))
                    .col(ColumnDef::new(LinenInventory::UpdatedAt).timestamp_with_time_zone().not_null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(MaintenanceReport::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(MaintenanceReport::ReportId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(MaintenanceReport::CabinNumber).string().not_null())
                    .col(ColumnDef::new(MaintenanceReport::Description).text().not_null())
                    .col(ColumnDef::new(MaintenanceReport::Severity).string().not_null()) // "low" | "medium" | "high"
                    .col(ColumnDef::new(MaintenanceReport::ReportedByCrewId).integer().not_null())
                    .col(ColumnDef::new(MaintenanceReport::ReportedAt).timestamp_with_time_zone().not_null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_index(
                Index::create()
                    .name("idx_cleaning_schedule_date")
                    .table(CleaningSchedule::Table)
                    .col(CleaningSchedule::ScheduledDate)
                    .to_owned(),
            )
            .await?;

        manager
            .create_index(
                Index::create()
                    .name("idx_assignment_crew")
                    .table(StaffScheduleAssignment::Table)
                    .col(StaffScheduleAssignment::CrewId)
                    .to_owned(),
            )
            .await?;

        manager
            .create_index(
                Index::create()
                    .name("idx_maintenance_cabin")
                    .table(MaintenanceReport::Table)
                    .col(MaintenanceReport::CabinNumber)
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(MaintenanceReport::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(LinenInventory::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(RoomStatus::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(StaffScheduleAssignment::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(CleaningSchedule::Table).to_owned())
            .await?;
        Ok(())
    }
}

#[derive(DeriveIden)]
enum CleaningSchedule {
    Table,
    ScheduleId,
    CabinNumber,
    ServiceType,
    ScheduledDate,
    Notes,
    CreatedAt,
    UpdatedAt,
}

#[derive(DeriveIden)]
enum StaffScheduleAssignment {
    Table,
    AssignmentId,
    ScheduleId,
    CrewId,
    AssignedAt,
}

#[derive(DeriveIden)]
enum RoomStatus {
    Table,
    RoomStatusId,
    CabinNumber,
    Status,
    AssignedCrewId,
    UpdatedAt,
}

#[derive(DeriveIden)]
enum LinenInventory {
    Table,
    LinenId,
    ItemName,
    Quantity,
    LowStockThreshold,
    UpdatedAt,
}

#[derive(DeriveIden)]
enum MaintenanceReport {
    Table,
    ReportId,
    CabinNumber,
    Description,
    Severity,
    ReportedByCrewId,
    ReportedAt,
}