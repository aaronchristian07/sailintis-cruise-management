use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(ItRequests::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(ItRequests::RequestId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(
                        ColumnDef::new(ItRequests::SubmittedByCrewId)
                            .integer()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(ItRequests::Category)
                            .string_len(50)
                            .not_null(),
                    )
                    .col(ColumnDef::new(ItRequests::Description).text().not_null())
                    .col(
                        ColumnDef::new(ItRequests::Status)
                            .string_len(20)
                            .not_null()
                            .default("open"),
                    )
                    .col(ColumnDef::new(ItRequests::Resolution).text().null())
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_it_requests_crew")
                            .from(ItRequests::Table, ItRequests::SubmittedByCrewId)
                            .to(CrewMembers::Table, CrewMembers::Id)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(DataBackups::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(DataBackups::BackupId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(
                        ColumnDef::new(DataBackups::BackupTimestamp)
                            .string_len(30)
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(DataBackups::Status)
                            .string_len(20)
                            .not_null(),
                    )
                    .col(ColumnDef::new(DataBackups::Notes).text().null())
                    .col(
                        ColumnDef::new(DataBackups::TriggeredByCrewId)
                            .integer()
                            .null(),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_data_backups_crew")
                            .from(DataBackups::Table, DataBackups::TriggeredByCrewId)
                            .to(CrewMembers::Table, CrewMembers::Id)
                            .on_delete(ForeignKeyAction::SetNull),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(SystemLogs::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(SystemLogs::LogId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(
                        ColumnDef::new(SystemLogs::ActorName)
                            .string_len(255)
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(SystemLogs::ActorRole)
                            .string_len(255)
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(SystemLogs::Timestamp)
                            .timestamp_with_time_zone()
                            .not_null(),
                    )
                    .col(ColumnDef::new(SystemLogs::Action).text().not_null())
                    .col(
                        ColumnDef::new(SystemLogs::Status)
                            .string_len(20)
                            .not_null()
                            .default("safe"),
                    )
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(SystemLogs::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(DataBackups::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(ItRequests::Table).to_owned())
            .await?;
        Ok(())
    }
}

#[derive(DeriveIden)]
enum ItRequests {
    Table,
    RequestId,
    SubmittedByCrewId,
    Category,
    Description,
    Status,
    Resolution,
}

#[derive(DeriveIden)]
enum DataBackups {
    Table,
    BackupId,
    BackupTimestamp,
    Status,
    Notes,
    TriggeredByCrewId,
}

#[derive(DeriveIden)]
enum SystemLogs {
    Table,
    LogId,
    ActorName,
    ActorRole,
    Timestamp,
    Action,
    Status,
}

// Referenced table (already created in prior migration — referenced only for FK)
#[derive(DeriveIden)]
enum CrewMembers {
    Table,
    Id,
}
