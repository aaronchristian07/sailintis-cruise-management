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
                    .col(ColumnDef::new(Users::ProfilePicture).string_len(255).not_null().default("/images/guest.png"))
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
        
        manager
            .create_table(
                Table::create()
                    .table(Permissions::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(Permissions::Id).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(Permissions::Name).string_len(255).unique_key().not_null())
                    .to_owned()
            ).await?;

        manager
            .create_table(
                Table::create()
                    .table(RolesPermissions::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(RolesPermissions::RoleId).integer().not_null())
                    .col(ColumnDef::new(RolesPermissions::PermissionId).integer().not_null())
                    .primary_key(
                        Index::create()
                            .name("pk-roles_permissions")
                            .col(RolesPermissions::RoleId)
                            .col(RolesPermissions::PermissionId)
                    )
                    .to_owned()
            ).await?;

        manager
            .create_table(
                Table::create()
                    .table(Tasks::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(Tasks::Id).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(Tasks::Name).string_len(255).not_null())
                    .col(ColumnDef::new(Tasks::Description).text().null())
                    .col(ColumnDef::new(Tasks::Date).date().not_null())
                    .col(ColumnDef::new(Tasks::Time).time().not_null())
                    .col(ColumnDef::new(Tasks::CrewId).integer().null())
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
        manager
            .drop_table(Table::drop().table(Permissions::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(RolesPermissions::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(Tasks::Table).to_owned())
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
}

#[derive(Iden)]
enum Permissions {
    Table,
    Id,
    Name
}

#[derive(Iden)]
enum RolesPermissions {
    Table,
    RoleId,
    PermissionId
}

#[derive(Iden)]
enum Tasks {
    Table,
    Id,
    Name,
    Description,
    Date,
    Time,
    CrewId
}
