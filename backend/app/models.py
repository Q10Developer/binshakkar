import uuid
from datetime import date, datetime

from sqlalchemy import (
    Column, String, Float, Integer, Date, DateTime, ForeignKey, Table
)
from sqlalchemy.orm import relationship

from .database import Base


def gen_id():
    return uuid.uuid4().hex


activity_kudos = Table(
    "activity_kudos",
    Base.metadata,
    Column("activity_id", String, ForeignKey("activities.id"), primary_key=True),
    Column("user_id", String, ForeignKey("users.id"), primary_key=True),
)


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=gen_id)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    avatar_color = Column(String, default="#C6FF3D")
    created_at = Column(DateTime, default=datetime.utcnow)

    activities = relationship("Activity", back_populates="owner")


class Activity(Base):
    __tablename__ = "activities"

    id = Column(String, primary_key=True, default=gen_id)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    type = Column(String, nullable=False)          # run | ride | swim | other
    title = Column(String, default="")
    distance_km = Column(Float, default=0)
    duration_min = Column(Float, default=0)
    note = Column(String, default="")
    activity_date = Column(Date, default=date.today)
    created_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("User", back_populates="activities")
    kudos_users = relationship("User", secondary=activity_kudos)


class Challenge(Base):
    __tablename__ = "challenges"

    id = Column(String, primary_key=True, default=gen_id)
    title = Column(String, nullable=False)
    activity_type = Column(String, nullable=False)
    days = Column(Integer, nullable=False)
    start_date = Column(Date, default=date.today)
    creator_id = Column(String, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    participants = relationship("ChallengeParticipant", back_populates="challenge")


class ChallengeParticipant(Base):
    __tablename__ = "challenge_participants"

    id = Column(String, primary_key=True, default=gen_id)
    challenge_id = Column(String, ForeignKey("challenges.id"), nullable=False)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    joined_at = Column(DateTime, default=datetime.utcnow)

    challenge = relationship("Challenge", back_populates="participants")
    completed_days = relationship("ChallengeCompletion", back_populates="participant")


class ChallengeCompletion(Base):
    __tablename__ = "challenge_completions"

    id = Column(String, primary_key=True, default=gen_id)
    participant_id = Column(String, ForeignKey("challenge_participants.id"), nullable=False)
    completed_date = Column(Date, default=date.today)

    participant = relationship("ChallengeParticipant", back_populates="completed_days")
