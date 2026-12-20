use tauri::State;
use crate::AppState;
use crate::dto::request_dto::UpdateSupplierInvoiceDTO;
use crate::dto::response_dto::SupplierInvoiceDTO;
use crate::services::supplier_invoice_service;

#[tauri::command]
pub async fn get_all_supplier_invoices(
    state: State<'_, AppState>,
) -> Result<Vec<SupplierInvoiceDTO>, String> {
    supplier_invoice_service::get_all_supplier_invoices(&state.db_conn).await
}

#[tauri::command]
pub async fn approve_supplier_invoice(
    state: State<'_, AppState>,
    payment_id: i32,
) -> Result<(), String> {
    supplier_invoice_service::review_supplier_invoice(
        &state.db_conn,
        UpdateSupplierInvoiceDTO { payment_id, status: "approved".to_string() },
    )
    .await
}

#[tauri::command]
pub async fn reject_supplier_invoice(
    state: State<'_, AppState>,
    payment_id: i32,
) -> Result<(), String> {
    supplier_invoice_service::review_supplier_invoice(
        &state.db_conn,
        UpdateSupplierInvoiceDTO { payment_id, status: "rejected".to_string() },
    )
    .await
}