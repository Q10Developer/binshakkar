from datetime import date
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..auth import get_current_user

router = APIRouter(prefix="/challenges", tags=["challenges"])


def _to_challenge_out(ch: models.Challenge, current_user_id: str) -> schemas.ChallengeOut:
    my_participant = next((p for p in ch.participants if p.user_id == current_user_id), None)
    leaderboard_rows = sorted(
        (
            schemas.ChallengeLeaderRow(
                user_id=p.user_id,
                name=p.user_id,  # placeholder, replaced below
                completed_days=len(p.completed_days),
            )
            for p in ch.participants
        ),
        key=lambda r: r.completed_days,
        reverse=True,
    )[:5]

    return schemas.ChallengeOut(
        id=ch.id,
        title=ch.title,
        activity_type=ch.activity_type,
        days=ch.days,
        start_date=ch.start_date,
        creator_id=ch.creator_id,
        participant_count=len(ch.participants),
        my_completed_days=len(my_participant.completed_days) if my_participant else 0,
        joined=my_participant is not None,
        leaderboard=leaderboard_rows,
    )


@router.get("", response_model=List[schemas.ChallengeOut])
def list_challenges(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    challenges = db.query(models.Challenge).order_by(models.Challenge.created_at.desc()).all()
    out = []
    for ch in challenges:
        result = _to_challenge_out(ch, current_user.id)
        # resolve real names for leaderboard rows
        user_map = {p.user_id: p for p in ch.participants}
        users = db.query(models.User).filter(models.User.id.in_(user_map.keys())).all()
        name_by_id = {u.id: u.name for u in users}
        for row in result.leaderboard:
            row.name = name_by_id.get(row.user_id, "Member")
        out.append(result)
    return out


@router.post("", response_model=schemas.ChallengeOut, status_code=201)
def create_challenge(
    payload: schemas.ChallengeIn,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    challenge = models.Challenge(
        title=payload.title.strip(),
        activity_type=payload.activity_type,
        days=payload.days,
        start_date=payload.start_date,
        creator_id=current_user.id,
    )
    db.add(challenge)
    db.commit()
    db.refresh(challenge)

    participant = models.ChallengeParticipant(challenge_id=challenge.id, user_id=current_user.id)
    db.add(participant)
    db.commit()
    db.refresh(challenge)

    result = _to_challenge_out(challenge, current_user.id)
    for row in result.leaderboard:
        row.name = current_user.name
    return result


@router.post("/{challenge_id}/join", response_model=schemas.ChallengeOut)
def join_challenge(
    challenge_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    challenge = db.query(models.Challenge).filter(models.Challenge.id == challenge_id).first()
    if not challenge:
        raise HTTPException(status_code=404, detail="Resolution not found.")

    existing = (
        db.query(models.ChallengeParticipant)
        .filter_by(challenge_id=challenge_id, user_id=current_user.id)
        .first()
    )
    if not existing:
        db.add(models.ChallengeParticipant(challenge_id=challenge_id, user_id=current_user.id))
        db.commit()
        db.refresh(challenge)

    result = _to_challenge_out(challenge, current_user.id)
    user_map = {p.user_id: p for p in challenge.participants}
    users = db.query(models.User).filter(models.User.id.in_(user_map.keys())).all()
    name_by_id = {u.id: u.name for u in users}
    for row in result.leaderboard:
        row.name = name_by_id.get(row.user_id, "Member")
    return result


@router.post("/{challenge_id}/complete", response_model=schemas.ChallengeOut)
def mark_today_complete(
    challenge_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    challenge = db.query(models.Challenge).filter(models.Challenge.id == challenge_id).first()
    if not challenge:
        raise HTTPException(status_code=404, detail="Resolution not found.")

    participant = (
        db.query(models.ChallengeParticipant)
        .filter_by(challenge_id=challenge_id, user_id=current_user.id)
        .first()
    )
    if not participant:
        raise HTTPException(status_code=400, detail="Join the resolution before logging a day.")

    today = date.today()
    already = (
        db.query(models.ChallengeCompletion)
        .filter_by(participant_id=participant.id, completed_date=today)
        .first()
    )
    if not already:
        db.add(models.ChallengeCompletion(participant_id=participant.id, completed_date=today))
        db.commit()
        db.refresh(challenge)

    result = _to_challenge_out(challenge, current_user.id)
    user_map = {p.user_id: p for p in challenge.participants}
    users = db.query(models.User).filter(models.User.id.in_(user_map.keys())).all()
    name_by_id = {u.id: u.name for u in users}
    for row in result.leaderboard:
        row.name = name_by_id.get(row.user_id, "Member")
    return result
