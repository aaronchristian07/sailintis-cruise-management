use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(MedicineStock::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(MedicineStock::MedicineId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(MedicineStock::Name).string_len(255).not_null())
                    .col(ColumnDef::new(MedicineStock::Description).text().null())
                    .col(ColumnDef::new(MedicineStock::Category).string_len(100).not_null())
                    .col(
                        ColumnDef::new(MedicineStock::Quantity)
                            .integer()
                            .not_null()
                            .default(0),
                    )
                    .col(ColumnDef::new(MedicineStock::Unit).string_len(50).not_null())
                    .col(ColumnDef::new(MedicineStock::ExpiryDate).date().not_null())
                    .col(ColumnDef::new(MedicineStock::LowStockThreshold).integer().not_null().default(10))
                    .col(ColumnDef::new(MedicineStock::CreatedAt).timestamp_with_time_zone().not_null().default(Expr::current_timestamp()))
                    .col(ColumnDef::new(MedicineStock::UpdatedAt).timestamp_with_time_zone().not_null().default(Expr::current_timestamp()))
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(MedicalRequest::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(MedicalRequest::RequestId).integer().not_null().auto_increment().primary_key(),)
                    .col(ColumnDef::new(MedicalRequest::PassengerId).integer().not_null())
                    .col(ColumnDef::new(MedicalRequest::Description).text().not_null())
                    .col(ColumnDef::new(MedicalRequest::Urgency).string_len(20).not_null().default("low"),)
                    .col(ColumnDef::new(MedicalRequest::Status).string_len(20).not_null().default("pending"),)
                    .col(ColumnDef::new(MedicalRequest::Notes).text().null())
                    .col(ColumnDef::new(MedicalRequest::CreatedAt).timestamp_with_time_zone().not_null().default(Expr::current_timestamp()),)
                    .col(ColumnDef::new(MedicalRequest::UpdatedAt).timestamp_with_time_zone().not_null().default(Expr::current_timestamp()),)
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(PassengerMedicalRecord::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(PassengerMedicalRecord::RecordId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(PassengerMedicalRecord::PassengerId).integer().not_null())
                    .col(ColumnDef::new(PassengerMedicalRecord::KnownConditions).text().null())
                    .col(ColumnDef::new(PassengerMedicalRecord::CurrentMedications).text().null())
                    .col(ColumnDef::new(PassengerMedicalRecord::Allergies).text().null())
                    .col(ColumnDef::new(PassengerMedicalRecord::EmergencyContact).string_len(255).null())
                    .col(ColumnDef::new(PassengerMedicalRecord::Notes).text().null())
                    .col(ColumnDef::new(PassengerMedicalRecord::UpdatedAt).timestamp_with_time_zone().not_null().default(Expr::current_timestamp()))
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(MedicalIncidentLog::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(MedicalIncidentLog::LogId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(MedicalIncidentLog::PassengerId).integer().not_null())
                    .col(ColumnDef::new(MedicalIncidentLog::LoggedByCrewId).integer().not_null())
                    .col(ColumnDef::new(MedicalIncidentLog::IncidentTitle).string_len(255).not_null())
                    .col(ColumnDef::new(MedicalIncidentLog::Assessment).text().not_null())
                    .col(ColumnDef::new(MedicalIncidentLog::Treatment).text().not_null())
                    .col(ColumnDef::new(MedicalIncidentLog::Response).text().not_null())
                    .col(ColumnDef::new(MedicalIncidentLog::Outcome).text().not_null())
                    .col(ColumnDef::new(MedicalIncidentLog::FollowUpRecommended).text().null())
                    .col(ColumnDef::new(MedicalIncidentLog::Urgency).string_len(20).not_null())
                    .col(ColumnDef::new(MedicalIncidentLog::OccurredAt).timestamp_with_time_zone().not_null())
                    .col(ColumnDef::new(MedicalIncidentLog::CreatedAt).timestamp_with_time_zone().not_null().default(Expr::current_timestamp()))
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(MedicalClearance::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(MedicalClearance::ClearanceId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(MedicalClearance::PassengerId).integer().not_null())
                    .col(ColumnDef::new(MedicalClearance::IssuedByCrewId).integer().not_null())
                    .col(ColumnDef::new(MedicalClearance::IncidentLogId).integer().null())
                    .col(ColumnDef::new(MedicalClearance::ClearanceType).string_len(50).not_null())
                    .col(ColumnDef::new(MedicalClearance::Assessment).text().not_null())
                    .col(
                        ColumnDef::new(MedicalClearance::IssuedAt)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk-clearance-incident_log_id")
                            .from(MedicalClearance::Table, MedicalClearance::IncidentLogId)
                            .to(MedicalIncidentLog::Table, MedicalIncidentLog::LogId)
                            .on_delete(ForeignKeyAction::SetNull),
                    )
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(MedicalClearance::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(MedicalIncidentLog::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(PassengerMedicalRecord::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(MedicalRequest::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(MedicineStock::Table).to_owned())
            .await?;
        Ok(())
    }
}

#[derive(DeriveIden)]
enum MedicineStock {
    Table,
    MedicineId,
    Name,
    Description,
    Category,
    Quantity,
    Unit,
    ExpiryDate,
    LowStockThreshold,
    CreatedAt,
    UpdatedAt,
}

#[derive(DeriveIden)]
enum MedicalRequest {
    Table,
    RequestId,
    PassengerId,
    Description,
    Urgency,
    Status,
    Notes,
    CreatedAt,
    UpdatedAt,
}

#[derive(DeriveIden)]
enum PassengerMedicalRecord {
    Table,
    RecordId,
    PassengerId,
    KnownConditions,
    CurrentMedications,
    Allergies,
    EmergencyContact,
    Notes,
    UpdatedAt,
}

#[derive(DeriveIden)]
enum MedicalIncidentLog {
    Table,
    LogId,
    PassengerId,
    LoggedByCrewId,
    IncidentTitle,
    Assessment,
    Treatment,
    Response,
    Outcome,
    FollowUpRecommended,
    Urgency,
    OccurredAt,
    CreatedAt,
}

#[derive(DeriveIden)]
enum MedicalClearance {
    Table,
    ClearanceId,
    PassengerId,
    IssuedByCrewId,
    IncidentLogId,
    ClearanceType,
    Assessment,
    IssuedAt,
}
