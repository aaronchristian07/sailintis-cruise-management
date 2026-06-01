use sea_orm_migration::{prelude::*};

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(Users::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(Users::Id).uuid().not_null().primary_key())
                    .col(ColumnDef::new(Users::DisplayName).string_len(255).not_null())
                    .col(ColumnDef::new(Users::PasswordHash).string_len(255).not_null())
                    .col(ColumnDef::new(Users::ProfilePicture).string_len(255).not_null().default("./public/images/guest.jpg"))
                    .col(ColumnDef::new(Users::UserType).string_len(255).not_null())
                    .col(ColumnDef::new(Users::RoleId).integer().not_null())
                    .col(ColumnDef::new(Users::IsActive).boolean().not_null().default(true))
                    .col(ColumnDef::new(Users::PassengerId).integer().null())
                    .col(ColumnDef::new(Users::CrewMemberId).integer().null())
                    .to_owned()
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(Roles::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(Roles::Id).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(Roles::Name).string_len(255).unique_key().not_null())
                    .to_owned()
            ).await?;

        manager
            .create_table(
                Table::create()
                    .table(Passengers::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(Passengers::Id).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(Passengers::Email).string_len(255).unique_key().not_null())
                    .col(ColumnDef::new(Passengers::IsVip).boolean().not_null().default(false))
                    .to_owned()
            ).await?;

        manager
            .create_table(
                Table::create()
                    .table(CrewMembers::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(CrewMembers::Id).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(CrewMembers::CrewUsername).string_len(255).unique_key().not_null())
                    // .col(ColumnDef::new(CrewMembers::Role).string_len(255).not_null())
                    // .col(ColumnDef::new(CrewMembers::Department).string_len(255).not_null())
                    .to_owned()
            ).await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(Users::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(CrewMembers::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(Passengers::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(Roles::Table).to_owned())
            .await?;
        Ok(())
    }
}

#[derive(Iden)]
enum Users {
    Table,
    Id,
    DisplayName,
    PasswordHash,
    ProfilePicture,
    UserType,
    RoleId,
    IsActive,
    PassengerId,
    CrewMemberId
}

#[derive(Iden)]
enum Passengers {
    Table,
    Id,
    Email,
    IsVip
}

#[derive(Iden)]
enum CrewMembers {
    Table,
    Id,
    CrewUsername,
    // Role,
    // Department
}

#[derive(Iden)]
enum Roles {
    Table,
    Id,
    Name
    // will add permissions
}