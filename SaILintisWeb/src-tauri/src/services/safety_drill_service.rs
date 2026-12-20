use sea_orm::*;
use crate::{
    dto::{
        request_dto::{
            CreateSafetyDrillDTO, UpdateDrillStatusDTO,
            RecordParticipantResultDTO,
        },
        response_dto::{
            SafetyDrillResponseDTO, DrillParticipantResponseDTO,
        },
    },
    models::{
        safety_drills::{
            ActiveModel as DrillActiveModel, Entity as SafetyDrill,
            Model as DrillModel, Column as DrillColumn,
        },
        safe_drill_participants::{
            ActiveModel as ParticipantActiveModel, Entity as DrillParticipant,
            Column as ParticipantColumn,
        },
    },
};

async fn build_drill_response(
    db: &DatabaseConnection,
    drill: DrillModel,
) -> Result<SafetyDrillResponseDTO, String> {
    let participants = DrillParticipant::find()
        .filter(ParticipantColumn::DrillId.eq(drill.drill_id))
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch participants: {}", e))?;

    let participant_dtos = participants
        .into_iter()
        .map(|p| DrillParticipantResponseDTO {
            participant_id: p.participant_id,
            drill_id: p.drill_id,
            crew_member_id: p.crew_member_id,
            station_reached: p.station_reached,
            reached_at: p.reached_at.map(|t| t.to_string()),
            passed: p.passed,
        })
        .collect();

    Ok(SafetyDrillResponseDTO {
        drill_id: drill.drill_id,
        drill_type: drill.drill_type,
        scheduled_date: drill.scheduled_date.to_string(),
        scheduled_time: drill.scheduled_time.to_string(),
        status: drill.status,
        scheduled_by: drill.scheduled_by,
        participants: participant_dtos,
    })
}

pub async fn create_drill(
    db: &DatabaseConnection,
    data: CreateSafetyDrillDTO,
) -> Result<SafetyDrillResponseDTO, String> {
    let active = DrillActiveModel {
        drill_type: Set(data.drill_type),
        scheduled_date: Set(data.scheduled_date),
        scheduled_time: Set(data.scheduled_time),
        status: Set("scheduled".to_string()),
        scheduled_by: Set(data.scheduled_by),
        ..Default::default()
    };

    let drill = active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to create drill: {}", e))?;

    build_drill_response(db, drill).await
}

pub async fn get_all_drills(
    db: &DatabaseConnection,
) -> Result<Vec<SafetyDrillResponseDTO>, String> {
    let drills = SafetyDrill::find()
        .order_by_asc(DrillColumn::ScheduledDate)
        .order_by_asc(DrillColumn::ScheduledTime)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch drills: {}", e))?;

    let mut result = Vec::with_capacity(drills.len());
    for drill in drills {
        result.push(build_drill_response(db, drill).await?);
    }
    Ok(result)
}

pub async fn update_drill_status(
    db: &DatabaseConnection,
    data: UpdateDrillStatusDTO,
) -> Result<(), String> {
    let drill = SafetyDrill::find_by_id(data.drill_id)
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?
        .ok_or_else(|| format!("Drill {} not found", data.drill_id))?;

    let mut active: DrillActiveModel = drill.into();
    active.status = Set(data.status);
    active.update(db).await.map_err(|e| format!("Failed to update drill: {}", e))?;
    Ok(())
}

pub async fn record_participant_result(
    db: &DatabaseConnection,
    data: RecordParticipantResultDTO,
) -> Result<(), String> {
    let existing = DrillParticipant::find()
        .filter(ParticipantColumn::DrillId.eq(data.drill_id))
        .filter(ParticipantColumn::CrewMemberId.eq(data.crew_member_id))
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?;

    match existing {
        Some(record) => {
            let mut active: ParticipantActiveModel = record.into();
            active.station_reached = Set(data.station_reached);
            active.reached_at = Set(data.reached_at);
            active.passed = Set(data.passed);
            active.update(db).await.map_err(|e| format!("Failed to update participant: {}", e))?;
        }
        None => {
            let active = ParticipantActiveModel {
                drill_id: Set(data.drill_id),
                crew_member_id: Set(data.crew_member_id),
                station_reached: Set(data.station_reached),
                reached_at: Set(data.reached_at),
                passed: Set(data.passed),
                ..Default::default()
            };
            active.insert(db).await.map_err(|e| format!("Failed to insert participant: {}", e))?;
        }
    }
    Ok(())
}
