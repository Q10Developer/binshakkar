from datetime import date, datetime
from typing import Optional, List

from pydantic import BaseModel, EmailStr, Field


# ---------- auth ----------
class RegisterIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


class UserOut(BaseModel):
    id: str
    name: str
    email: EmailStr
    avatar_color: str

    class Config:
        from_attributes = True


# ---------- activities ----------
class ActivityIn(BaseModel):
    type: str = Field(pattern="^(run|ride|swim|other)$")
    title: Optional[str] = ""
    distance_km: float = 0
    duration_min: float = 0
    note: Optional[str] = ""
    activity_date: date


class ActivityOut(BaseModel):
    id: str
    user_id: str
    user_name: str
    user_avatar_color: str
    type: str
    title: str
    distance_km: float
    duration_min: float
    note: str
    activity_date: date
    kudos_count: int
    kudos_given_by_me: bool

    class Config:
        from_attributes = True


# ---------- challenges ----------
class ChallengeIn(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    activity_type: str = Field(pattern="^(run|ride|swim|other)$")
    days: int = Field(gt=0, le=1000)
    start_date: date


class ChallengeOut(BaseModel):
    id: str
    title: str
    activity_type: str
    days: int
    start_date: date
    creator_id: str
    participant_count: int
    my_completed_days: int
    joined: bool
    leaderboard: List["ChallengeLeaderRow"]

    class Config:
        from_attributes = True


class ChallengeLeaderRow(BaseModel):
    user_id: str
    name: str
    completed_days: int


# ---------- leaderboard ----------
class LeaderboardRow(BaseModel):
    user_id: str
    name: str
    avatar_color: str
    total_km: float
    total_activities: int


TokenOut.model_rebuild()
ChallengeOut.model_rebuild()
