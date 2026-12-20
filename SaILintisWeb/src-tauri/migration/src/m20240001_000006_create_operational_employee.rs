use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(PassengerCheckin::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(PassengerCheckin::CheckinId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(PassengerCheckin::PassengerId).integer().not_null())
                    .col(ColumnDef::new(PassengerCheckin::CabinNumber).string_len(10).not_null())
                    .col(ColumnDef::new(PassengerCheckin::Status).string_len(20).not_null().default("expected"))
                    .col(ColumnDef::new(PassengerCheckin::CheckedInAt).date_time().null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(ShipAnnouncement::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(ShipAnnouncement::AnnouncementId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(ShipAnnouncement::Message).text().not_null())
                    .col(ColumnDef::new(ShipAnnouncement::SentAt).date_time().not_null())
                    .col(ColumnDef::new(ShipAnnouncement::SentByCrewId).integer().not_null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(OperationalIssue::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(OperationalIssue::IssueId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(OperationalIssue::Title).string_len(255).not_null())
                    .col(ColumnDef::new(OperationalIssue::Description).text().not_null())
                    .col(ColumnDef::new(OperationalIssue::Status).string_len(20).not_null().default("open"))
                    .col(ColumnDef::new(OperationalIssue::ReportedByCrewId).integer().not_null())
                    .col(ColumnDef::new(OperationalIssue::EscalatedAt).date_time().null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(StaffScheduleRequest::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(StaffScheduleRequest::RequestId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(StaffScheduleRequest::CrewMemberId).integer().not_null())
                    .col(ColumnDef::new(StaffScheduleRequest::WorkDate).date().not_null())
                    .col(ColumnDef::new(StaffScheduleRequest::Position).string_len(255).not_null())
                    .col(ColumnDef::new(StaffScheduleRequest::ShiftFrom).time().not_null())
                    .col(ColumnDef::new(StaffScheduleRequest::ShiftTo).time().not_null())
                    .col(
                        ColumnDef::new(StaffScheduleRequest::Status)
                            .string_len(20)
                            .not_null()
                            .default("pending"),
                    )
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(StaffScheduleRequest::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(OperationalIssue::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(ShipAnnouncement::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(PassengerCheckin::Table).to_owned())
            .await?;
        Ok(())
    }
}

#[derive(DeriveIden)]
enum PassengerCheckin {
    Table,
    CheckinId,
    PassengerId,
    CabinNumber,
    Status,
    CheckedInAt,
}

#[derive(DeriveIden)]
enum ShipAnnouncement {
    Table,
    AnnouncementId,
    Message,
    SentAt,
    SentByCrewId,
}

#[derive(DeriveIden)]
enum OperationalIssue {
    Table,
    IssueId,
    Title,
    Description,
    Status,
    ReportedByCrewId,
    EscalatedAt,
}

#[derive(DeriveIden)]
enum StaffScheduleRequest {
    Table,
    RequestId,
    CrewMemberId,
    WorkDate,
    Position,
    ShiftFrom,
    ShiftTo,
    Status,
}
