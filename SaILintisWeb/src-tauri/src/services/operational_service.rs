use chrono::Utc;
use sea_orm::*;
use crate::dto::{
    request_dto::{EscalateIssueDTO, MakeAnnouncementDTO},
    response_dto::{BoardingStatusDTO, BoardingTimelineEntryDTO},
};
use crate::models::{
    passenger_checkin::{
        Column as CheckinColumn,
        Entity as PassengerCheckin,
    },
    ship_announcement::{
        Model as AnnouncementModel,
        ActiveModel as AnnouncementActiveModel,
        Entity as AnnouncementEntity,
        Column as AnnouncementColumn,
    },
    operational_issue::{
        ActiveModel as IssueActiveModel,
        Column as IssueColumn,
        Entity as OperationalIssue,
        Model as IssueModel,
    },
};

pub async fn get_boarding_status(
    db: &DatabaseConnection,
) -> Result<BoardingStatusDTO, String> {
    let all = PassengerCheckin::find()
        .order_by_asc(CheckinColumn::CheckinId)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch check-in records: {}", e))?;

    let total = all.len() as i32;
    let checked_in = all.iter().filter(|r| r.status == "checked_in").count() as i32;
    let expected = total - checked_in;

    let passengers = all
        .into_iter()
        .map(|r| BoardingTimelineEntryDTO {
            checkin_id: r.checkin_id,
            passenger_id: r.passenger_id,
            cabin_number: r.cabin_number,
            status: r.status,
            checked_in_at: r.checked_in_at.map(|dt| dt.to_string()),
        })
        .collect();

    Ok(BoardingStatusDTO {
        total,
        checked_in,
        expected,
        passengers,
    })
}

pub async fn get_boarding_timeline(
    db: &DatabaseConnection,
) -> Result<Vec<BoardingTimelineEntryDTO>, String> {
    let records = PassengerCheckin::find()
        .filter(CheckinColumn::Status.eq("checked_in"))
        .order_by_asc(CheckinColumn::CheckedInAt)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch boarding timeline: {}", e))?;

    let entries = records
        .into_iter()
        .map(|r| BoardingTimelineEntryDTO {
            checkin_id: r.checkin_id,
            passenger_id: r.passenger_id,
            cabin_number: r.cabin_number,
            status: r.status,
            checked_in_at: r.checked_in_at.map(|dt| dt.to_string()),
        })
        .collect();

    Ok(entries)
}

pub async fn make_announcement(
    db: &DatabaseConnection,
    data: MakeAnnouncementDTO,
) -> Result<AnnouncementModel, String> {
    let now = Utc::now().naive_utc();

    let record = AnnouncementActiveModel {
        message: Set(data.message),
        sent_at: Set(now),
        sent_by_crew_id: Set(data.sent_by_crew_id),
        ..Default::default()
    };

    record
        .insert(db)
        .await
        .map_err(|e| format!("Failed to persist announcement: {}", e))
}

pub async fn get_announcements(
    db: &DatabaseConnection
) -> Result<Vec<AnnouncementModel>, String> {
    AnnouncementEntity::find()
        .order_by_desc(AnnouncementColumn::AnnouncementId)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch announcements: {}", e))
}

pub async fn escalate_issue(
    db: &DatabaseConnection,
    data: EscalateIssueDTO,
) -> Result<IssueModel, String> {
    let now = Utc::now().naive_utc();

    let record = IssueActiveModel {
        title: Set(data.title),
        description: Set(data.description),
        status: Set("escalated".to_string()),
        reported_by_crew_id: Set(data.reported_by_crew_id),
        escalated_at: Set(Some(now)),
        ..Default::default()
    };

    record
        .insert(db)
        .await
        .map_err(|e| format!("Failed to escalate issue: {}", e))
}

pub async fn get_all_issues(
    db: &DatabaseConnection,
) -> Result<Vec<IssueModel>, String> {
    OperationalIssue::find()
        .order_by_desc(IssueColumn::IssueId)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch operational issues: {}", e))
}