use sea_orm_migration::{prelude::*};

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(Parts::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(Parts::Id).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(Parts::Name).string_len(255).not_null())
                    .col(ColumnDef::new(Parts::InventoryCount).integer().not_null())
                    .col(ColumnDef::new(Parts::Condition).string_len(20).not_null())
                    .to_owned()
            ).await?;

        manager
            .create_table(
                Table::create()
                    .table(PartsRequests::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(PartsRequests::Id).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(PartsRequests::Location).string_len(255).not_null())
                    .col(ColumnDef::new(PartsRequests::Severity).string_len(50).not_null())
                    .col(ColumnDef::new(PartsRequests::Status).string_len(50).not_null().default("Unprocessed"))
                    .col(ColumnDef::new(PartsRequests::PartsId).integer().not_null())
                    .col(ColumnDef::new(PartsRequests::CrewId).integer().not_null())
                    .to_owned()
            ).await?;
        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(Parts::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(PartsRequests::Table).to_owned())
            .await?;
        Ok(())
    }
}

#[derive(Iden)]
enum Parts {
    Table,
    Id,
    Name,
    InventoryCount,
    Condition
}

#[derive(Iden)]
enum PartsRequests {
    Table,
    Id,
    Location,
    Severity,
    Status,
    PartsId,
    CrewId,
}