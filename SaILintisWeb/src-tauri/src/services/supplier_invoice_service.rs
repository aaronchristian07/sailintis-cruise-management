use sea_orm::*;
use crate::{
    dto::{request_dto::UpdateSupplierInvoiceDTO, response_dto::SupplierInvoiceDTO},
    models::supplier_invoice::{ActiveModel as SupplierInvoiceActiveModel, Column as InvoiceColumn, Entity as InvoiceEntity}
};

pub async fn get_all_supplier_invoices(db: &DatabaseConnection) -> Result<Vec<SupplierInvoiceDTO>, String> {
    let records = InvoiceEntity::find()
        .order_by_desc(InvoiceColumn::SubmittedAt)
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
    let record = InvoiceEntity::find_by_id(data.payment_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Supplier payment {} not found", data.payment_id))?;

    let mut active: SupplierInvoiceActiveModel = record.into();
    active.status = Set(data.status);

    active.update(db).await.map_err(|e| format!("Failed to update supplier payment: {}", e))?;
    Ok(())
}

pub async fn get_total_invoice_amounts(db: &DatabaseConnection, voyage_id: i32) -> Result<i32, String> {
    let invoices = InvoiceEntity::find()
        .filter(InvoiceColumn::VoyageId.eq(voyage_id))
        .filter(InvoiceColumn::Status.eq("approved"))
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;
    
    let total_invoices = invoices.iter()
        .map(|i| i.amount)
        .sum();

    Ok(total_invoices)
}