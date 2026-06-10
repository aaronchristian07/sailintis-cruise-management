use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(Payroll::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(Payroll::PayrollId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(Payroll::CrewId).integer().not_null())
                    .col(ColumnDef::new(Payroll::VoyageId).integer().not_null())
                    .col(ColumnDef::new(Payroll::ContractType).string_len(100).not_null())
                    .col(ColumnDef::new(Payroll::Rank).string_len(100).not_null())
                    .col(ColumnDef::new(Payroll::NetPay).decimal_len(12, 2).not_null())
                    .col(ColumnDef::new(Payroll::PayPeriodStart).date().not_null())
                    .col(ColumnDef::new(Payroll::PayPeriodEnd).date().not_null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(SupplierInvoice::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(SupplierInvoice::InvoiceId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(SupplierInvoice::SupplierId).string_len(255).not_null())
                    .col(ColumnDef::new(SupplierInvoice::Amount).decimal_len(12, 2).not_null())
                    .col(ColumnDef::new(SupplierInvoice::Status).string_len(50).not_null().default("pending"))
                    .col(ColumnDef::new(SupplierInvoice::VoyageId).integer().not_null())
                    .col(ColumnDef::new(SupplierInvoice::SubmittedAt).timestamp_with_time_zone().not_null().default(Expr::current_timestamp()))
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(RefundRequest::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(RefundRequest::RefundId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(RefundRequest::PassengerId).integer().not_null())
                    .col(ColumnDef::new(RefundRequest::VoyageId).integer().not_null())
                    .col(ColumnDef::new(RefundRequest::Amount).decimal_len(12, 2).not_null())
                    .col(ColumnDef::new(RefundRequest::Reason).text().not_null())
                    .col(ColumnDef::new(RefundRequest::Status).string_len(50).not_null().default("pending"))
                    .col(ColumnDef::new(RefundRequest::RequestedAt).timestamp_with_time_zone().not_null().default(Expr::current_timestamp()))
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(OnboardSpending::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(OnboardSpending::SpendingId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(OnboardSpending::PassengerId).integer().not_null())
                    .col(ColumnDef::new(OnboardSpending::VoyageId).integer().not_null())
                    .col(ColumnDef::new(OnboardSpending::Category).string_len(100).not_null())
                    .col(ColumnDef::new(OnboardSpending::Amount).integer().not_null())
                    .col(ColumnDef::new(OnboardSpending::ChargedAt).timestamp_with_time_zone().not_null().default(Expr::current_timestamp()))
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(TaxReport::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(TaxReport::ReportId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(TaxReport::VoyageId).integer().not_null())
                    .col(ColumnDef::new(TaxReport::QuarterLabel).string_len(20).not_null())
                    .col(ColumnDef::new(TaxReport::TaxAmount).decimal_len(14, 2).not_null())
                    .col(ColumnDef::new(TaxReport::SubmittedAt).timestamp().null())
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(OperationalExpense::Table)
                    .if_not_exists()
                    .col(ColumnDef::new(OperationalExpense::ExpenseId).integer().not_null().auto_increment().primary_key())
                    .col(ColumnDef::new(OperationalExpense::VoyageId).integer().not_null())
                    .col(ColumnDef::new(OperationalExpense::Category).string_len(100).not_null())
                    .col(ColumnDef::new(OperationalExpense::Description).string_len(500).not_null())
                    .col(ColumnDef::new(OperationalExpense::Amount).integer().not_null())
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.drop_table(Table::drop().table(OperationalExpense::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(TaxReport::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(OnboardSpending::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(RefundRequest::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(SupplierInvoice::Table).to_owned()).await?;
        manager.drop_table(Table::drop().table(Payroll::Table).to_owned()).await?;
        Ok(())
    }
}

#[derive(DeriveIden)]
enum Payroll {
    Table,
    PayrollId,
    CrewId,
    VoyageId,
    ContractType,
    Rank,
    NetPay,
    PayPeriodStart,
    PayPeriodEnd,
}

#[derive(DeriveIden)]
enum SupplierInvoice {
    Table,
    InvoiceId,
    SupplierId,
    Amount,
    Status,
    VoyageId,
    SubmittedAt,
}

#[derive(DeriveIden)]
enum RefundRequest {
    Table,
    RefundId,
    PassengerId,
    VoyageId,
    Amount,
    Reason,
    Status,
    RequestedAt,
}

#[derive(DeriveIden)]
enum OnboardSpending {
    Table,
    SpendingId,
    PassengerId,
    VoyageId,
    Category,
    Amount,
    ChargedAt,
}

#[derive(DeriveIden)]
enum TaxReport {
    Table,
    ReportId,
    VoyageId,
    QuarterLabel,
    TaxAmount,
    SubmittedAt,
}

#[derive(DeriveIden)]
enum OperationalExpense {
    Table,
    ExpenseId,
    VoyageId,
    Category,
    Description,
    Amount,
}
