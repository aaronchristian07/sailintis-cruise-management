use sea_orm::*;
use crate::{
    dto::{request_dto::UpdateSupplierInvoiceDTO, response_dto::SupplierInvoiceDTO},
    models::supplier_invoice::{ActiveModel as SupplierInvoiceActiveModel, Column as SupplierInvoiceColumn, Entity as SupplierInvoiceEntity}
};

pub async fn get_all_supplier_invoices(db: &DatabaseConnection) -> Result<Vec<SupplierInvoiceDTO>, String> {
    let records = SupplierInvoiceEntity::find()
        .order_by_desc(SupplierInvoiceColumn::SubmittedAt)
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    Ok(records.into_iter().map(|m| SupplierInvoiceDTO {
        invoice_id: m.invoice_id,
        supplier_id: m.supplier_id,
        amount: m.amount,
        voyage_id: m.voyage_id,
        submitted_at: m.submitted_at.to_string(),
    }).collect())
}

pub async fn review_supplier_invoice(db: &DatabaseConnection, data: UpdateSupplierInvoiceDTO) -> Result<(), String> {
    let record = SupplierInvoiceEntity::find_by_id(data.payment_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Supplier payment {} not found", data.payment_id))?;

    let mut active: SupplierInvoiceActiveModel = record.into();
    active.status = Set(data.status);

    active.update(db).await.map_err(|e| format!("Failed to update supplier payment: {}", e))?;
    Ok(())
}