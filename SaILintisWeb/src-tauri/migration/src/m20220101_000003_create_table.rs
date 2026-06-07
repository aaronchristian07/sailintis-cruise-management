use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                .table(EventSchedule::Table)
                .if_not_exists()
                .col(ColumnDef::new(EventSchedule::ScheduleId).integer().not_null().auto_increment().primary_key(),)
                .col(ColumnDef::new(EventSchedule::Date).date().not_null())
                .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(Performance::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(Performance::PerformanceId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(Performance::Venue).string().not_null())
                    .col(ColumnDef::new(Performance::TimeFrom).time().not_null())
                    .col(ColumnDef::new(Performance::TimeTo).time().not_null())
                    .col(ColumnDef::new(Performance::ScheduleId).integer().not_null())
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk-performance-schedule_id")
                            .from(Performance::Table, Performance::ScheduleId)
                            .to(EventSchedule::Table, EventSchedule::ScheduleId)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(Performance::Table).to_owned())
            .await?;

        manager
            .drop_table(Table::drop().table(EventSchedule::Table).to_owned())
            .await?;

        Ok(())
    }
}

#[derive(DeriveIden)]
enum EventSchedule {
    Table,
    ScheduleId,
    Date,
}

#[derive(DeriveIden)]
enum Performance {
    Table,
    PerformanceId,
    Venue,
    TimeFrom,
    TimeTo,
    ScheduleId,
}