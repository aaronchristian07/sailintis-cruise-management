use sea_orm::*;
use crate::dto::security_dto::{
    AddBlacklistDTO, BlacklistResponseDTO, CreateIncidentReportDTO, CreateMisconductCaseDTO,
    IncidentReportResponseDTO, MisconductCaseResponseDTO, TriggerSecurityAlertDTO,
    VerifyMisconductCaseDTO,
};
use crate::models::{
    incident_reports::{
        ActiveModel as IncidentActiveModel, Entity as IncidentReports,
        Model as IncidentModel,
    },
    misconduct_cases::{
        ActiveModel as MisconductActiveModel, Column as MisconductColumn,
        Entity as MisconductCases, Model as MisconductModel,
    },
    passenger_blacklist::{
        ActiveModel as BlacklistActiveModel, Column as BlacklistColumn,
        Entity as PassengerBlacklist, Model as BlacklistModel,
    },
    passengers::{Column as PassengerColumn, Entity as Passengers},
    security_alerts::{ActiveModel as AlertActiveModel, Entity as SecurityAlerts, Model as AlertModel},
};

// ── Incident Reports ──────────────────────────────────────────────────────────

pub async fn create_incident_report(
    db: &DatabaseConnection,
    data: CreateIncidentReportDTO,
) -> Result<IncidentModel, String> {
    let active = IncidentActiveModel {
        description: Set(data.description),
        passenger_id: Set(data.passenger_id),
        reported_by: Set(data.reported_by),
        ..Default::default()
    };

    active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to create incident report: {}", e))
}

pub async fn get_all_incident_reports(
    db: &DatabaseConnection,
) -> Result<Vec<IncidentReportResponseDTO>, String> {
    let incidents = IncidentReports::find()
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch incident reports: {}", e))?;

    let mut result = Vec::with_capacity(incidents.len());

    for incident in incidents {
        let passenger = Passengers::find_by_id(incident.passenger_id)
            .one(db)
            .await
            .map_err(|e| format!("DB error fetching passenger: {}", e))?;

        let passenger_name = passenger
            .and_then(|p| {
                // passenger model joins users for display_name — use a join or fallback to id
                Some(format!("Passenger #{}", p.id))
            })
            .unwrap_or_else(|| format!("Passenger #{}", incident.passenger_id));

        result.push(IncidentReportResponseDTO {
            incident_id: incident.incident_id,
            description: incident.description,
            passenger_id: incident.passenger_id,
            passenger_name,
            reported_by: incident.reported_by,
        });
    }

    Ok(result)
}

// ── Passenger Blacklist ───────────────────────────────────────────────────────

pub async fn add_to_blacklist(
    db: &DatabaseConnection,
    data: AddBlacklistDTO,
) -> Result<BlacklistModel, String> {
    // Guard: already blacklisted
    let existing = PassengerBlacklist::find()
        .filter(BlacklistColumn::PassengerId.eq(data.passenger_id))
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?;

    if existing.is_some() {
        return Err(format!("Passenger {} is already on the blacklist", data.passenger_id));
    }

    let active = BlacklistActiveModel {
        passenger_id: Set(data.passenger_id),
        reason: Set(data.reason),
        added_by: Set(data.added_by),
        ..Default::default()
    };

    active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to add to blacklist: {}", e))
}

pub async fn get_all_blacklist(
    db: &DatabaseConnection,
) -> Result<Vec<BlacklistResponseDTO>, String> {
    let entries = PassengerBlacklist::find()
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch blacklist: {}", e))?;

    let mut result = Vec::with_capacity(entries.len());

    for entry in entries {
        let passenger_name = format!("Passenger #{}", entry.passenger_id);

        result.push(BlacklistResponseDTO {
            blacklist_id: entry.blacklist_id,
            passenger_id: entry.passenger_id,
            passenger_name,
            reason: entry.reason,
            added_by: entry.added_by,
        });
    }

    Ok(result)
}

// ── Misconduct Cases ──────────────────────────────────────────────────────────

pub async fn create_misconduct_case(
    db: &DatabaseConnection,
    data: CreateMisconductCaseDTO,
) -> Result<MisconductModel, String> {
    // Validate incident exists
    IncidentReports::find_by_id(data.incident_report_id)
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?
        .ok_or_else(|| format!("Incident report {} not found", data.incident_report_id))?;

    let active = MisconductActiveModel {
        incident_report_id: Set(data.incident_report_id),
        description: Set(data.description),
        is_verified: Set(false),
        verified_by: Set(None),
        ..Default::default()
    };

    active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to create misconduct case: {}", e))
}

pub async fn get_all_misconduct_cases(
    db: &DatabaseConnection,
) -> Result<Vec<MisconductCaseResponseDTO>, String> {
    let cases = MisconductCases::find()
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch misconduct cases: {}", e))?;

    let mut result = Vec::with_capacity(cases.len());

    for case in cases {
        let incident = IncidentReports::find_by_id(case.incident_report_id)
            .one(db)
            .await
            .map_err(|e| format!("DB error: {}", e))?
            .ok_or_else(|| format!("Incident {} not found", case.incident_report_id))?;

        let passenger_name = format!("Passenger #{}", incident.passenger_id);

        result.push(MisconductCaseResponseDTO {
            case_id: case.case_id,
            incident_report_id: case.incident_report_id,
            description: case.description,
            is_verified: case.is_verified,
            verified_by: case.verified_by,
            passenger_id: incident.passenger_id,
            passenger_name,
        });
    }

    Ok(result)
}

pub async fn verify_misconduct_case(
    db: &DatabaseConnection,
    data: VerifyMisconductCaseDTO,
) -> Result<(), String> {
    let case = MisconductCases::find_by_id(data.case_id)
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?
        .ok_or_else(|| format!("Misconduct case {} not found", data.case_id))?;

    let mut active: MisconductActiveModel = case.into();
    active.is_verified = Set(true);
    active.verified_by = Set(Some(data.verified_by));

    active
        .update(db)
        .await
        .map_err(|e| format!("Failed to verify misconduct case: {}", e))?;

    Ok(())
}

// ── Security Alerts ───────────────────────────────────────────────────────────

pub async fn trigger_security_alert(
    db: &DatabaseConnection,
    data: TriggerSecurityAlertDTO,
) -> Result<AlertModel, String> {
    let active = AlertActiveModel {
        area_id: Set(data.area_id),
        message: Set(data.message),
        sent_by: Set(data.sent_by),
        ..Default::default()
    };

    active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to trigger security alert: {}", e))
}
