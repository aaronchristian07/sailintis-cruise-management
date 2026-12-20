import { ReactNode } from "react";
import LoginPage from "../views/LoginPage";
import RegisterPage from "../views/RegisterPage";
import HomePage from "../views/HomePage";
import CreateCrewAccountPage from "../views/CreateCrewAccountPage";
import ProfilePage from "../views/ProfilePage";
import ViewAccountsPage from "../views/ViewAccountsPage";
import RolePermissionPage from "../views/it/RolePermissionPage";
import ViewDailyTaskPage from "../views/ViewDailyTaskPage";
import UpdateCrewAccount from "../views/UpdateAccountPage";
import PartsRequestPage from "../views/PartsRequestPage";
import PartsRequestDetailPage from "../views/PartsRequestDetailPage";
import EventSchedulePage from "../views/EventSchedulePage";
import PerformanceSeatingPage from "../views/PerformanceSeatingPage";
import HousekeepingSupervisorPage from "../views/HousekeepingSupervisorPage";
import HousekeepingStaffPage from "../views/HousekeepingStaffPage";
import MedicineStockPage from "../views/MedicineStockPage";
import MedicalPassengerManagementPage from "../views/MedicalPassengerManagementPage";
import PayrollPage from "../views/finance/PayrollPage";
import TaxReportPage from "../views/finance/TaxReportPage";
import VoyageFinancePage from "../views/finance/VoyageFinancePage";
import MakeAnnouncementPage from "../views/operations/MakeAnnouncementPage";
import BoardingStatusPage from "../views/operations/BoardingStatusPage";
import BoardingTimelinePage from "../views/operations/BoardingTimelinePage";
import ViewScheduleRequestPage from "../views/operations/ViewScheduleRequestPage";
import EscalateIssuePage from "../views/operations/EscalateIssuePage";
import DeptPerformanceReportsPage from "../views/cruiseOperations/DeptPerformanceReportsPage";
import EmergencyReportDetailPage from "../views/cruiseOperations/EmergencyReportDetailPage";
import EmergencyReportsPage from "../views/cruiseOperations/EmergencyReportsPage";
import VoyageSchedulePage from "../views/cruiseOperations/VoyageSchedulePage";
import JobVacanciesPage from "../views/hr/JobVacanciesPage";
import JobApplicationsPage from "../views/hr/JobApplicationsPage";
import StaffContractsPage from "../views/hr/StaffContractsPage";
import LeaveRequestsPage from "../views/hr/LeaveRequestPage";
import CrewPromotionsPage from "../views/hr/CrewPromotionsPage";
import PerformanceEvaluationsPage from "../views/hr/PerformanceEvaluationsPage";
import ShipDashboardPage from "../views/shipCaptain/ShipDashboardPage";
import ViewFutureRoutePage from "../views/shipCaptain/ViewFutureRoutePage";
import ApproveBroadcastPage from "../views/shipCaptain/ApproveBroadcastPage";
import AuthorizeEvacuationPage from "../views/shipCaptain/AuthorizeEvacuationPage";
import FoodInventoryPage from "../views/restaurant/FoodInventoryPage";
import RestockRequestPage from "../views/restaurant/RestockRequestPage";
import RestaurantMenuPage from "../views/restaurant/RestaurantMenuPage";
import RestaurantBookingPage from "../views/restaurant/RestaurantBookingPage";
import RestaurantSeatingPage from "../views/restaurant/RestaurantSeatingPage";
import ViewSafetyDrillsPage from "../views/safety/ViewSafetyDrillsPage";
import ScheduleSafetyDrillPage from "../views/safety/ScheduleSafetyDrillPage";
import RecordDrillResultPage from "../views/safety/RecordDrillResultPage";
import SafetyInspectionReportsPage from "../views/safety/SafetyInspectionReportsPage";
import TriggerSafetyAlertPage from "../views/safety/TriggerSafetyAlertPage";
import EventCaseLogsPage from "../views/safety/EventCaseLogsPage";
import ViewFinancialsAndRefundsPage from "../views/ViewFinancialsAndRefundsPage";
import PassengerDashboardPage from "../views/passenger/PassengerDashboardPage";
import ItRequestsPage from "../views/it/ItRequestsPage";
import ResetPasswordPage from "../views/it/ResetPasswordPage";
import DataBackupPage from "../views/it/DataBackupPage";
import SystemLogsPage from "../views/it/SystemLogsPage";

export interface AppRoute {
    path: string;
    name: string;
    requiredPermission: string | null;
    component: ReactNode;
    isPublic: boolean;
    inSidebar: boolean;
}

export const APP_ROUTES: Record<string, AppRoute> = {
    login: {
        path: '/login',
        name: 'Login',
        requiredPermission: null,
        component: <LoginPage />,
        isPublic: true,
        inSidebar: false
    },
    register: {
        path: '/register',
        name: 'Register',
        requiredPermission: null,
        component: <RegisterPage />,
        isPublic: true,
        inSidebar: false
    },
    home: {
        path: '/home',
        name: 'Home',
        requiredPermission: 'home',
        component: <HomePage />,
        isPublic: false,
        inSidebar: true
    },
    passengerDashboard: {
        path: '/passenger/dashboard',
        name: 'Dashboard',
        requiredPermission: 'view_spending_dashboard',
        component: <PassengerDashboardPage />,
        isPublic: false,
        inSidebar: true
    },
    profile: {
        path: '/profile',
        name: 'Profile',
        requiredPermission: 'profile',
        component: <ProfilePage />,
        isPublic: false,
        inSidebar: true
    },
    createCrew: {
        path: '/crew/create',
        name: 'Create Crew Account',
        requiredPermission: 'create_crew_account',
        component: <CreateCrewAccountPage />,
        isPublic: false,
        inSidebar: true
    },
    viewAccounts: {
        path: '/accounts',
        name: 'View Accounts',
        requiredPermission: 'get_all_users',
        component: <ViewAccountsPage />,
        isPublic: false,
        inSidebar: true
    },
    editAccount: {
        path: '/accounts/update',
        name: 'Update Accounts',
        requiredPermission: 'update_crew_account',
        component: <UpdateCrewAccount />,
        isPublic: false,
        inSidebar: false
    },
    editRoles: {
        path: '/roles/update',
        name: 'Roles & Permissions',
        requiredPermission: 'update_role_permsission',
        component: <RolePermissionPage />,
        isPublic: false,
        inSidebar: true
    },
    viewDailyTasks: {
        path: '/tasks',
        name: 'Daily Tasks',
        requiredPermission: 'get_tasks_for_engineer',
        component: <ViewDailyTaskPage />,
        isPublic: false,
        inSidebar: true
    },
    createPartsRequest: {
        path: '/parts-request',
        name: 'Parts Request',
        requiredPermission: 'create_parts_request',
        component: <PartsRequestPage />,
        isPublic: false,
        inSidebar: true
    },
    partsRequestDetail: {
        path: '/parts-request/detail',
        name: 'Parts Request Detail',
        requiredPermission: 'update_parts_request',
        component: <PartsRequestDetailPage />,
        isPublic: false,
        inSidebar: false
    },
    eventSchedule: {
        path: '/event-schedule',
        name: 'Event Schedule',
        requiredPermission: 'get_event_performances',
        component: <EventSchedulePage />,
        isPublic: false,
        inSidebar: true
    },
    performanceDetail: {
        path: '/event-schedule/performance',
        name: 'Update Event Schedule',
        requiredPermission: 'update_performance',
        component: <PerformanceSeatingPage />,
        isPublic: false,
        inSidebar: false
    },
    housekeepingSupervisor: {
        path: '/housekeeping',
        name: 'Housekeeping',
        requiredPermission: 'get_all_cleaning_schedules',
        component: <HousekeepingSupervisorPage />,
        isPublic: false,
        inSidebar: true
    },
    housekeepingStaff: {
        path: '/housekeeping/my-schedule',
        name: 'My Schedule',
        requiredPermission: 'view_my_cleaning_schedule',
        component: <HousekeepingStaffPage />,
        isPublic: false,
        inSidebar: true
    },
    medicineStock: {
        path: '/medical/medicine-stock',
        name: 'Medicine Stock',
        requiredPermission: 'manage_medicine_stock',
        component: <MedicineStockPage />,
        isPublic: false,
        inSidebar: true
    },
    medicalPassengerManagement: {
        path: '/medical/passengers',
        name: 'Passenger Medical',
        requiredPermission: 'view_medical_requests',
        component: <MedicalPassengerManagementPage />,
        isPublic: false,
        inSidebar: true
    },
    payroll: {
        path: '/finance/payroll',
        name: 'Payroll',
        requiredPermission: 'view_all_payroll',
        component: <PayrollPage />,
        isPublic: false,
        inSidebar: true
    },
    viewTransactionsAndRefunds: {
        path: '/finance/transactions',
        name: 'Transactions and Refunds',
        requiredPermission: 'view_transactions',
        component: <ViewFinancialsAndRefundsPage />,
        isPublic: false,
        inSidebar: true
    },
    taxReport: {
        path: '/finance/tax-report',
        name: 'Tax Reports',
        requiredPermission: 'get_all_tax_reports',
        component: <TaxReportPage />,
        isPublic: false,
        inSidebar: true
    },
    voyageFinance: {
        path: '/finance/voyage',
        name: 'Voyage Finance',
        requiredPermission: 'view_total_voyage_revenue',
        component: <VoyageFinancePage />,
        isPublic: false,
        inSidebar: true
    },
    makeAnnouncement: {
        path: '/announcement',
        name: 'Make Announcement',
        requiredPermission: 'make_announcement',
        component: <MakeAnnouncementPage />,
        isPublic: false,
        inSidebar: true
    },
    boardingStatus: {
        path: '/boarding/status',
        name: 'Boarding Status',
        requiredPermission: 'get_boarding_status',
        component: <BoardingStatusPage />,
        isPublic: false,
        inSidebar: true
    },
    boardingTimeline: {
        path: '/boarding/timeline',
        name: 'Boarding Timeline',
        requiredPermission: 'get_boarding_timeline',
        component: <BoardingTimelinePage />,
        isPublic: false,
        inSidebar: true
    },
    viewScheduleRequests: {
        path: '/schedule-requests',
        name: 'Schedule Requests',
        requiredPermission: 'get_schedule_requests_for_crew',
        component: <ViewScheduleRequestPage />,
        isPublic: false,
        inSidebar: true
    },
    escalateIssue: {
        path: '/issues',
        name: 'Operational Issues',
        requiredPermission: 'escalate_issue',
        component: <EscalateIssuePage />,
        isPublic: false,
        inSidebar: true
    },
    voyageSchedule: {
        path: '/voyage-schedule',
        name: 'Voyage Schedule',
        requiredPermission: 'get_all_voyages',
        component: <VoyageSchedulePage />,
        isPublic: false,
        inSidebar: true
    },
    deptPerformanceReports: {
        path: '/dept-performance-reports',
        name: 'Department Performance',
        requiredPermission: 'get_all_dept_perf_reports',
        component: <DeptPerformanceReportsPage />,
        isPublic: false,
        inSidebar: true
    },
    emergencyReports: {
        path: '/emergency-reports',
        name: 'Emergency Reports',
        requiredPermission: 'get_all_emergency_reports',
        component: <EmergencyReportsPage />,
        isPublic: false,
        inSidebar: true
    },
    emergencyReportDetail: {
        path: '/emergency-reports/detail',
        name: 'Emergency Report Detail',
        requiredPermission: 'review_emergency_report',
        component: <EmergencyReportDetailPage />,
        isPublic: false,
        inSidebar: false
    },
    hrJobVacancies: {
        path: '/hr/vacancies',
        name: 'Job Vacancies',
        requiredPermission: 'get_all_job_vacancies',
        component: <JobVacanciesPage />,
        isPublic: false,
        inSidebar: true,
    },
    hrJobApplications: {
        path: '/hr/applications',
        name: 'Job Applications',
        requiredPermission: 'get_applications_by_vacancy',
        component: <JobApplicationsPage />,
        isPublic: false,
        inSidebar: true,
    },
    hrLeaveRequests: {
        path: '/hr/leave',
        name: 'Leave Requests',
        requiredPermission: 'get_all_leave_requests',
        component: <LeaveRequestsPage />,
        isPublic: false,
        inSidebar: true,
    },
    hrStaffContracts: {
        path: '/hr/contracts',
        name: 'Staff Contracts',
        requiredPermission: 'get_all_staff_contracts',
        component: <StaffContractsPage />,
        isPublic: false,
        inSidebar: true,
    },
    hrCrewPromotions: {
        path: '/hr/promotions',
        name: 'Crew Promotions',
        requiredPermission: 'get_all_crew_promotions',
        component: <CrewPromotionsPage />,
        isPublic: false,
        inSidebar: true,
    },
    hrPerformanceEvaluations: {
        path: '/hr/evaluations',
        name: 'Performance Evaluations',
        requiredPermission: 'get_all_performance_evaluations',
        component: <PerformanceEvaluationsPage />,
        isPublic: false,
        inSidebar: true,
    },
    shipDashboard: {
        path: '/ship/dashboard',
        name: 'Ship Dashboard',
        requiredPermission: 'get_ship_dashboard',
        component: <ShipDashboardPage />,
        isPublic: false,
        inSidebar: true
    },
    viewFutureRoute: {
        path: '/ship/route',
        name: 'Voyage Route',
        requiredPermission: 'get_active_voyage_route',
        component: <ViewFutureRoutePage />,
        isPublic: false,
        inSidebar: true
    },
    approveBroadcast: {
        path: '/ship/broadcasts',
        name: 'Emergency Broadcasts',
        requiredPermission: 'authorize_emergency_broadcast',
        component: <ApproveBroadcastPage />,
        isPublic: false,
        inSidebar: true
    },
    authorizeEvacuation: {
        path: '/ship/evacuation',
        name: 'Evacuation Orders',
        requiredPermission: 'authorize_evacuation_order',
        component: <AuthorizeEvacuationPage />,
        isPublic: false,
        inSidebar: true
    },
    foodInventory: {
        path: '/food-inventory',
        name: 'Food Inventory',
        requiredPermission: 'get_food_inventory',
        component: <FoodInventoryPage />,
        isPublic: false,
        inSidebar: true
    },
    restockRequest: {
        path: '/restock-request',
        name: 'Restock Request',
        requiredPermission: 'create_restock_request',
        component: <RestockRequestPage />,
        isPublic: false,
        inSidebar: true
    },
    restaurantMenu: {
        path: '/restaurant-menu',
        name: 'Restaurant Menu',
        requiredPermission: 'get_restaurant_menu',
        component: <RestaurantMenuPage />,
        isPublic: false,
        inSidebar: true
    },
    restaurantBooking: {
        path: '/restaurant-booking',
        name: 'Restaurant Booking',
        requiredPermission: 'get_all_reservations',
        component: <RestaurantBookingPage />,
        isPublic: false,
        inSidebar: true
    },
    restaurantSeating: {
        path: '/restaurant-seating',
        name: 'Restaurant Seating',
        requiredPermission: 'create_restaurant_reservation',
        component: <RestaurantSeatingPage />,
        isPublic: false,
        inSidebar: false
    },
    safetyDrills: {
        path: '/safety/drills',
        name: 'Safety Drills',
        requiredPermission: 'get_all_safety_drills',
        component: <ViewSafetyDrillsPage />,
        isPublic: false,
        inSidebar: true,
    },
    scheduleSafetyDrill: {
        path: '/safety/drills/schedule',
        name: 'Schedule Safety Drill',
        requiredPermission: 'schedule_safety_drills',
        component: <ScheduleSafetyDrillPage />,
        isPublic: false,
        inSidebar: false,
    },
    recordDrillResult: {
        path: '/safety/drills/record-result',
        name: 'Record Drill Result',
        requiredPermission: 'schedule_safety_drills',
        component: <RecordDrillResultPage />,
        isPublic: false,
        inSidebar: false,
    },
    safetyInspectionReports: {
        path: '/safety/inspections',
        name: 'Inspection Reports',
        requiredPermission: 'crud_safety_inspection_reports',
        component: <SafetyInspectionReportsPage />,
        isPublic: false,
        inSidebar: true,
    },
    triggerSafetyAlert: {
        path: '/safety/alerts/trigger',
        name: 'Trigger Safety Alert',
        requiredPermission: 'trigger_safety_alert',
        component: <TriggerSafetyAlertPage />,
        isPublic: false,
        inSidebar: true,
    },
    eventCaseLogs: {
        path: '/safety/logs',
        name: 'Event Case Logs',
        requiredPermission: 'get_event_case_logs',
        component: <EventCaseLogsPage />,
        isPublic: false,
        inSidebar: true,
    },
    itRequests: {
        path: '/it-requests',
        name: 'IT Requests',
        requiredPermission: 'create_it_requests',
        component: <ItRequestsPage />,
        isPublic: false,
        inSidebar: true,
    },
    systemLogs: {
        path: '/system-logs',
        name: 'System Logs',
        requiredPermission: 'get_system_logs',
        component: <SystemLogsPage />,
        isPublic: false,
        inSidebar: true,
    },
    resetPassword: {
        path: '/reset-password',
        name: 'Reset Password',
        requiredPermission: 'reset_user_password',
        component: <ResetPasswordPage />,
        isPublic: false,
        inSidebar: true,
    },
    dataBackups: {
        path: '/data-backups',
        name: 'Data Backups',
        requiredPermission: 'get_all_data_backups',
        component: <DataBackupPage />,
        isPublic: false,
        inSidebar: true,
    },
};
