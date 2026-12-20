use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(JobVacancies::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(JobVacancies::VacancyId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(JobVacancies::RoleId).integer().not_null())
                    .col(ColumnDef::new(JobVacancies::Description).text().not_null())
                    .col(ColumnDef::new(JobVacancies::IsOpen).boolean().not_null().default(true))
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(JobApplications::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(JobApplications::ApplicationId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(JobApplications::VacancyId).integer().not_null())
                    .col(ColumnDef::new(JobApplications::ApplicantName).string_len(255).not_null())
                    .col(ColumnDef::new(JobApplications::CvUrl).string_len(500).not_null())
                    .col(ColumnDef::new(JobApplications::Status).string_len(50).not_null().default("pending"))
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_job_applications_vacancy")
                            .from(JobApplications::Table, JobApplications::VacancyId)
                            .to(JobVacancies::Table, JobVacancies::VacancyId)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(StaffContracts::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(StaffContracts::ContractId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(StaffContracts::CrewMemberId).integer().not_null())
                    .col(ColumnDef::new(StaffContracts::ContractType).string_len(100).not_null())
                    .col(ColumnDef::new(StaffContracts::Rank).string_len(100).not_null())
                    .col(ColumnDef::new(StaffContracts::StartDate).date().not_null())
                    .col(ColumnDef::new(StaffContracts::EndDate).date().not_null())
                    .col(ColumnDef::new(StaffContracts::AssignedVoyageId).integer().not_null())
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_staff_contracts_assigned_voyage")
                            .from(StaffContracts::Table, StaffContracts::AssignedVoyageId)
                            .to(Voyages::Table, Voyages::VoyageId)
                            .on_delete(ForeignKeyAction::Restrict),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(LeaveRequests::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(LeaveRequests::LeaveId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(LeaveRequests::CrewMemberId).integer().not_null())
                    .col(ColumnDef::new(LeaveRequests::StartDate).date().not_null())
                    .col(ColumnDef::new(LeaveRequests::EndDate).date().not_null())
                    .col(ColumnDef::new(LeaveRequests::Reason).text().not_null())
                    .col(ColumnDef::new(LeaveRequests::Status).string_len(50).not_null().default("pending"))
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(PerformanceEvaluations::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(PerformanceEvaluations::EvaluationId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(PerformanceEvaluations::CrewMemberId).integer().not_null())
                    .col(ColumnDef::new(PerformanceEvaluations::Month).integer().not_null())
                    .col(ColumnDef::new(PerformanceEvaluations::Year).integer().not_null())
                    .col(ColumnDef::new(PerformanceEvaluations::JobPerformance).string_len(50).not_null())
                    .col(ColumnDef::new(PerformanceEvaluations::Discipline).string_len(50).not_null())
                    .col(ColumnDef::new(PerformanceEvaluations::OverallPerformance).text().null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(CrewPromotions::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(CrewPromotions::PromotionId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(CrewPromotions::CrewMemberId).integer().not_null())
                    .col(ColumnDef::new(CrewPromotions::TargetRoleId).integer().not_null())
                    .col(ColumnDef::new(CrewPromotions::Status).string_len(50).not_null().default("proposed"))
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk-crew_promotions-crew_member_id")
                            .from(CrewPromotions::Table, CrewPromotions::CrewMemberId)
                            .to(CrewMembers::Table, CrewMembers::Id)
                            .on_delete(ForeignKeyAction::Restrict),
                    )
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.drop_table(Table::drop().table(CrewPromotions::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(PerformanceEvaluations::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(LeaveRequests::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(StaffContracts::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(JobApplications::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(JobVacancies::Table).to_owned()).await?;
        Ok(())
    }
}

#[derive(DeriveIden)]
enum JobVacancies {
    Table,
    VacancyId,
    RoleId,
    Description,
    IsOpen,
}

#[derive(DeriveIden)]
enum JobApplications {
    Table,
    ApplicationId,
    VacancyId,
    ApplicantName,
    CvUrl,
    Status,
}

#[derive(DeriveIden)]
enum StaffContracts {
    Table,
    ContractId,
    CrewMemberId,
    ContractType,
    Rank,
    StartDate,
    EndDate,
    AssignedVoyageId,
}

#[derive(DeriveIden)]
enum LeaveRequests {
    Table,
    LeaveId,
    CrewMemberId,
    StartDate,
    EndDate,
    Reason,
    Status,
}

#[derive(DeriveIden)]
enum PerformanceEvaluations {
    Table,
    EvaluationId,
    CrewMemberId,
    Month,
    Year,
    JobPerformance,
    Discipline,
    OverallPerformance,
}

#[derive(DeriveIden)]
enum CrewPromotions {
    Table,
    PromotionId,
    CrewMemberId,
    TargetRoleId,
    Status,
}

#[derive(DeriveIden)]
enum Voyages {
    Table,
    VoyageId,
}

#[derive(DeriveIden)]
enum CrewMembers {
    Table,
    Id,
}