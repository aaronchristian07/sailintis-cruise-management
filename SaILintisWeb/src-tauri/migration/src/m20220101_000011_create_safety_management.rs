use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(SafetyDrills::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(SafetyDrills::DrillId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(SafetyDrills::DrillType).string().not_null())
                    .col(ColumnDef::new(SafetyDrills::ScheduledDate).date().not_null())
                    .col(ColumnDef::new(SafetyDrills::ScheduledTime).time().not_null())
                    .col(ColumnDef::new(SafetyDrills::Status).string().not_null().default("scheduled"))
                    .col(ColumnDef::new(SafetyDrills::ScheduledBy).integer().not_null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(SafeDrillParticipants::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(SafeDrillParticipants::ParticipantId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(SafeDrillParticipants::DrillId).integer().not_null())
                    .col(ColumnDef::new(SafeDrillParticipants::CrewMemberId).integer().not_null())
                    .col(ColumnDef::new(SafeDrillParticipants::StationReached).string().null())
                    .col(ColumnDef::new(SafeDrillParticipants::ReachedAt).time().null())
                    .col(ColumnDef::new(SafeDrillParticipants::Passed).boolean().not_null().default(false))
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_drill_participants_drill")
                            .from(SafeDrillParticipants::Table, SafeDrillParticipants::DrillId)
                            .to(SafetyDrills::Table, SafetyDrills::DrillId)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .index(
                        Index::create()
                            .name("uq_drill_participant")
                            .unique()
                            .col(SafeDrillParticipants::DrillId)
                            .col(SafeDrillParticipants::CrewMemberId),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(SafetyInspectionReports::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(SafetyInspectionReports::ReportId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(SafetyInspectionReports::ItemInspected).string().not_null())
                    .col(ColumnDef::new(SafetyInspectionReports::Location).string().not_null())
                    .col(ColumnDef::new(SafetyInspectionReports::Result).string().not_null())
                    .col(ColumnDef::new(SafetyInspectionReports::CorrectiveAction).string().null())
                    .col(ColumnDef::new(SafetyInspectionReports::SignedOff).boolean().not_null().default(false))
                    .col(ColumnDef::new(SafetyInspectionReports::InspectedBy).integer().not_null())
                    .col(ColumnDef::new(SafetyInspectionReports::InspectionDate).date().not_null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(SafetyAlerts::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(SafetyAlerts::AlertId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(SafetyAlerts::AlertType).string().not_null())
                    .col(ColumnDef::new(SafetyAlerts::Scope).string().not_null())
                    .col(ColumnDef::new(SafetyAlerts::Zone).string().null())
                    .col(ColumnDef::new(SafetyAlerts::Description).string().not_null())
                    .col(ColumnDef::new(SafetyAlerts::TriggeredBy).integer().not_null())
                    .col(ColumnDef::new(SafetyAlerts::TriggeredAt).timestamp_with_time_zone().not_null())
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.drop_table(Table::drop().table(SafeDrillParticipants::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(SafetyDrills::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(SafetyInspectionReports::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(SafetyAlerts::Table).to_owned()).await?;
        Ok(())
    }
}

#[derive(DeriveIden)]
enum SafetyDrills {
    Table,
    DrillId,
    DrillType,
    ScheduledDate,
    ScheduledTime,
    Status,
    ScheduledBy,
}

#[derive(DeriveIden)]
enum SafeDrillParticipants {
    Table,
    ParticipantId,
    DrillId,
    CrewMemberId,
    StationReached,
    ReachedAt,
    Passed,
}

#[derive(DeriveIden)]
enum SafetyInspectionReports {
    Table,
    ReportId,
    ItemInspected,
    Location,
    Result,
    CorrectiveAction,
    SignedOff,
    InspectedBy,
    InspectionDate,
}

#[derive(DeriveIden)]
enum SafetyAlerts {
    Table,
    AlertId,
    AlertType,
    Scope,
    Zone,
    Description,
    TriggeredBy,
    TriggeredAt,
}
