use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(Transaction::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(Transaction::TransactionId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(
                        ColumnDef::new(Transaction::PassengerId)
                            .integer()
                            .not_null(),
                    )
                    .col(ColumnDef::new(Transaction::VoyageId).integer().not_null())
                    .col(ColumnDef::new(Transaction::Category).string().not_null())
                    .col(ColumnDef::new(Transaction::Amount).integer().not_null())
                    .col(
                        ColumnDef::new(Transaction::TransactionMade)
                            .timestamp_with_time_zone()
                            .not_null(),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_transaction_passenger")
                            .from(Transaction::Table, Transaction::PassengerId)
                            .to(Passengers::Table, Passengers::Id)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(Transaction::Table).to_owned())
            .await?;

        Ok(())
    }
}

#[derive(DeriveIden)]
enum Transaction {
    Table,
    TransactionId,
    PassengerId,
    VoyageId,
    Category,
    Amount,
    TransactionMade,
}

#[derive(Iden)]
enum Passengers {
    Table,
    Id,
}
