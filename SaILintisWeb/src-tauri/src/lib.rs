// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

use std::sync::Mutex;

use sea_orm::DatabaseConnection;
use serde::{Deserialize, Serialize};
pub mod controllers;
mod database;
pub mod models;
pub mod util;
pub use controllers::*;
pub mod dto;
pub mod services;
use sqlx::types::Uuid;

pub struct AppState {
    db_conn: DatabaseConnection,
    pub session_user: Mutex<Option<SessionUser>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SessionUser {
    pub id: Uuid,
    pub display_name: String,
    pub user_type: String,
    pub profile_picture: String,
    pub role_id: i32,
    pub role_name: String,
    pub passenger: Option<PassengerProfile>,
    pub crew: Option<CrewProfile>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PassengerProfile {
    pub id: i32,
    pub email: String,
    pub is_vip: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CrewProfile {
    pub id: i32,
    pub crew_username: String,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    dotenvy::dotenv().ok();
    let conn = database::connection::create_connection();
    let setup_conn = conn.clone();

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(AppState {
            db_conn: conn,
            session_user: Mutex::new(None),
        })
        .setup(move |_app| {
            services::ship_dashboard_service::start_dashboard_entry_generator(&setup_conn);

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            passenger_controller::enter_passenger,
            crew_controller::enter_crew_account,
            auth_controller::login_user,
            util::session::get_session_user,
            auth_controller::verify_page_access,
            auth_controller::logout_user,
            user_controller::get_all_users,
            user_controller::get_user_by_id,
            user_controller::update_passenger,
            crew_controller::update_crew_account,
            user_controller::delete_user,
            role_controller::get_all_roles,
            permission_controller::get_all_permissions,
            permission_controller::get_permissions_for_role,
            permission_controller::create_permission,
            role_permission_controller::update_role_permissions,
            role_permission_controller::check_permission,
            task_controller::get_tasks_for_engineer,
            task_controller::create_task,
            part_controller::get_all_parts,
            part_controller::get_part_options,
            part_request_controller::get_parts_requests_by_crew,
            part_request_controller::create_parts_request,
            part_request_controller::update_request_status,
            part_request_controller::get_all_parts_requests,
            event_schedule_controller::enter_schedule,
            event_schedule_controller::get_event_performances,
            event_schedule_controller::edit_event_schedule,
            event_schedule_controller::delete_event_schedule,
            performance_controller::enter_performance,
            performance_controller::edit_performance,
            performance_controller::delete_performance,
            performance_seat_controller::get_seats_for_performance,
            performance_seat_controller::book_performance_seats,
            performance_seat_controller::open_early_access_seats,
            cleaning_schedule_controller::create_cleaning_schedule,
            cleaning_schedule_controller::get_all_cleaning_schedules,
            cleaning_schedule_controller::update_cleaning_schedule,
            cleaning_schedule_controller::get_housekeeping_staff,
            housekeeping_staff_assignment_controller::assign_staff_to_schedule,
            housekeeping_staff_assignment_controller::remove_staff_from_schedule,
            housekeeping_staff_assignment_controller::get_all_staff_assignments,
            housekeeping_room_controller::get_all_room_statuses,
            housekeeping_room_controller::update_room_status,
            linen_inventory_controller::get_all_linen_inventory,
            linen_inventory_controller::create_linen_item,
            linen_inventory_controller::update_linen_item,
            linen_inventory_controller::delete_linen_item,
            maintenance_report_controller::report_maintenance_issue,
            maintenance_report_controller::get_all_maintenance_reports,
            medical_request_controller::get_all_medical_requests,
            medical_request_controller::update_medical_request_status,
            medical_record_controller::get_passenger_medical_record,
            medical_incident_controller::log_medical_incident,
            medical_incident_controller::get_all_medical_incident_logs,
            medical_incident_controller::get_incident_logs_by_passenger,
            medical_clearance_controller::issue_medical_clearance,
            medical_clearance_controller::get_clearances_by_passenger,
            medicine_stock_controller::create_medicine_stock,
            medicine_stock_controller::get_all_medicine_stocks,
            medicine_stock_controller::get_medicine_stock_by_id,
            medicine_stock_controller::update_medicine_stock,
            medicine_stock_controller::delete_medicine_stock,
            payroll_controller::get_all_payroll,
            payroll_controller::insert_payroll,
            payroll_controller::update_payroll,
            onboard_spending_controller::get_all_onboard_spending,
            operational_expense_controller::get_voyage_revenue_summary,
            operational_expense_controller::get_all_operational_expenses,
            refund_request_controller::get_all_refund_requests,
            refund_request_controller::get_refund_requests_for_passenger,
            refund_request_controller::approve_refund_request,
            refund_request_controller::reject_refund_request,
            refund_request_controller::create_refund_request,
            supplier_invoice_controller::get_all_supplier_invoices,
            supplier_invoice_controller::approve_supplier_invoice,
            supplier_invoice_controller::reject_supplier_invoice,
            tax_report_controller::get_all_tax_reports,
            tax_report_controller::create_tax_report,
            tax_report_controller::update_tax_report,
            tax_report_controller::submit_tax_report,
            staff_schedule_request_controller::submit_schedule_request,
            staff_schedule_request_controller::get_all_schedule_requests,
            staff_schedule_request_controller::get_schedule_requests_for_crew,
            staff_schedule_request_controller::approve_staff_schedule,
            staff_schedule_request_controller::reject_staff_schedule,
            operational_controller::get_boarding_status,
            operational_controller::get_boarding_timeline,
            operational_controller::make_announcement,
            operational_controller::get_announcements,
            operational_controller::escalate_issue,
            operational_controller::get_all_issues,
            dept_perf_report_controller::create_dept_perf_report,
            dept_perf_report_controller::get_all_dept_perf_reports,
            emergency_report_controller::create_emergency_report,
            emergency_report_controller::get_all_emergency_reports,
            emergency_report_controller::review_emergency_report,
            voyage_controller::create_ship,
            voyage_controller::get_all_ships,
            voyage_controller::create_voyage,
            voyage_controller::get_all_voyages,
            voyage_controller::update_voyage,
            voyage_controller::delete_voyage,
            job_vacancy_controller::create_job_vacancy,
            job_vacancy_controller::get_all_job_vacancies,
            job_vacancy_controller::update_job_vacancy,
            job_vacancy_controller::delete_job_vacancy,
            job_vacancy_controller::delete_job_vacancy,
            job_application_controller::create_job_application,
            job_application_controller::get_applications_by_vacancy,
            job_application_controller::decide_job_application,
            job_application_controller::decide_job_application,
            leave_request_controller::get_all_leave_requests,
            leave_request_controller::decide_leave_request,
            staff_contract_controller::create_staff_contract,
            staff_contract_controller::get_all_staff_contracts,
            staff_contract_controller::get_contracts_by_crew,
            staff_contract_controller::update_staff_contract,
            staff_contract_controller::delete_staff_contract,
            crew_promotion_controller::propose_crew_promotion,
            crew_promotion_controller::get_all_crew_promotions,
            crew_promotion_controller::decide_crew_promotion,
            crew_promotion_controller::decide_crew_promotion,
            performance_evaluation_controller::create_performance_evaluation,
            performance_evaluation_controller::get_all_performance_evaluations,
            performance_evaluation_controller::get_evaluations_by_crew,
            ship_dashboard_controller::get_ship_dashboard,
            route_waypoint_controller::add_route_waypoint,
            route_waypoint_controller::update_route_waypoint,
            route_waypoint_controller::get_voyage_waypoints,
            emergency_broadcast_controller::get_emergency_broadcasts,
            emergency_broadcast_controller::create_emergency_broadcast,
            emergency_broadcast_controller::authorize_emergency_broadcast,
            evacuation_order_controller::get_evacuation_orders,
            evacuation_order_controller::authorize_evacuation_order,
            evacuation_order_controller::update_evacuation_order_status,
            food_inventory_controller::get_food_inventory,
            food_inventory_controller::create_food_inventory,
            food_inventory_controller::update_food_inventory,
            food_inventory_controller::delete_food_inventory,
            restock_request_controller::get_restock_requests,
            restock_request_controller::create_restock_request,
            restaurant_menu_controller::get_restaurant_menu,
            restaurant_menu_controller::create_menu_item,
            restaurant_menu_controller::update_menu_item,
            restaurant_menu_controller::delete_menu_item,
            restaurant_reservation_controller::get_tables_for_slot,
            restaurant_reservation_controller::create_restaurant_reservation,
            restaurant_reservation_controller::get_all_reservations,
            restaurant_reservation_controller::update_reservation_status,
            safety_drill_controller::create_safety_drill,
            safety_drill_controller::get_all_safety_drills,
            safety_drill_controller::update_safety_drill_status,
            safety_drill_controller::record_drill_participant_result,
            safety_alert_controller::trigger_safety_alert,
            safety_alert_controller::get_all_safety_alerts,
            safety_alert_controller::get_event_case_logs,
            safety_inspection_controller::create_inspection_report,
            safety_inspection_controller::get_all_inspection_reports,
            safety_inspection_controller::update_inspection_report,
            safety_inspection_controller::sign_off_inspection_report,
            safety_inspection_controller::delete_inspection_report,
            transaction_controller::get_passenger_transactions,
            transaction_controller::get_passenger_total_spending,
            transaction_controller::get_passenger_category_spending,
            transaction_controller::get_all_transactions_by_voyage,
            it_request_controller::get_all_it_requests,
            it_request_controller::submit_it_request,
            it_request_controller::update_it_request_status,
            it_request_controller::delete_it_request,
            system_log_controller::get_system_logs,
            system_log_controller::update_system_log_status,
            backup_controller::get_all_data_backups,
            backup_controller::trigger_data_backup,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
