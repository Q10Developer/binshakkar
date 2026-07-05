from datetime import date, timedelta
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..auth import get_current_user

router = APIRouter(tags=["activities"])


def _to_activity_out(a: models.Activity, current_user_id: str) -> schemas.ActivityOut:
    return schemas.ActivityOut(
        id=a.id,
        user_id=a.user_id,
        user_name=a.owner.name,
        user_avatar_color=a.owner.avatar_color,
        type=a.type,
        title=a.title or "",
        distance_km=a.distance_km,
        duration_min=a.duration_min,
        note=a.note or "",
        activity_date=a.activity_date,
        kudos_count=len(a.kudos_users),
        kudos_given_by_me=any(u.id == current_user_id for u in a.kudos_users),
    )


@router.get("/activities", response_model=List[schemas.ActivityOut])
def list_activities(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    activities = (
        db.query(models.Activity)
        .order_by(models.Activity.activity_date.desc(), models.Activity.created_at.desc())
        .limit(200)
        .all()
    )
    return [_to_activity_out(a, current_user.id) for a in activities]


@router.post("/activities", response_model=schemas.ActivityOut, status_code=201)
def create_activity(
    payload: schemas.ActivityIn,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if payload.distance_km <= 0 and payload.duration_min <= 0:
        raise HTTPException(status_code=400, detail="Add a distance or duration to log this session.")

    activity = models.Activity(
        user_id=current_user.id,
        type=payload.type,
        title=payload.title or "",
        distance_km=payload.distance_km,
        duration_min=payload.duration_min,
        note=payload.note or "",
        activity_date=payload.activity_date,
    )
    db.add(activity)
    db.commit()
    db.refresh(activity)
    return _to_activity_out(activity, current_user.id)


@router.post("/activities/{activity_id}/kudos", response_model=schemas.ActivityOut)
def toggle_kudos(
    activity_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    activity = db.query(models.Activity).filter(models.Activity.id == activity_id).first()
    if not activity:
        raise HTTPException(status_code=404, detail="Activity not found.")

    if current_user in activity.kudos_users:
        activity.kudos_users.remove(current_user)
    else:
        activity.kudos_users.append(current_user)
    db.commit()
    db.refresh(activity)
    return _to_activity_out(activity, current_user.id)


@router.get("/leaderboard", response_model=List[schemas.LeaderboardRow])
def leaderboard(
    period: Optional[str] = "all",
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    since = None
    today = date.today()
    if period == "week":
        since = today - timedelta(days=today.weekday())
    elif period == "month":
        since = today.replace(day=1)

    q = db.query(
        models.User.id,
        models.User.name,
        models.User.avatar_color,
        func.coalesce(func.sum(models.Activity.distance_km), 0.0).label("total_km"),
        func.count(models.Activity.id).label("total_activities"),
    ).outerjoin(
        models.Activity,
        (models.Activity.user_id == models.User.id)
        & (models.Activity.activity_date >= since if since else True),
    ).group_by(models.User.id).order_by(func.coalesce(func.sum(models.Activity.distance_km), 0.0).desc())

    rows = q.all()
    return [
        schemas.LeaderboardRow(
            user_id=r[0], name=r[1], avatar_color=r[2],
            total_km=round(r[3] or 0, 2), total_activities=r[4],
        )
        for r in rows
    ]
