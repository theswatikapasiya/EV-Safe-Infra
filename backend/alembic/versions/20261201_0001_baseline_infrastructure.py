"""Baseline infrastructure migration

Revision ID: 0001_baseline
Revises:
Create Date: 2026-12-01 00:00:00
"""

from collections.abc import Sequence

revision: str = "0001_baseline"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Baseline revision verifying Alembic tracking without premature domain tables."""


def downgrade() -> None:
    """Revert baseline revision."""

