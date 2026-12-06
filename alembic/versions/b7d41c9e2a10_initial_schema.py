"""initial schema (areas, coverage, four-status workflow)

Revision ID: b7d41c9e2a10
Revises:
Create Date: 2026-12-06 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = "b7d41c9e2a10"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

# create_type=False: the enum types are created once, explicitly, in upgrade(),
# so reportstatus can be shared by two tables without "type already exists".
userrole = postgresql.ENUM("citizen", "organization", name="userrole", create_type=False)
severity = postgresql.ENUM("low", "medium", "high", name="severity", create_type=False)
reportstatus = postgresql.ENUM(
    "waiting_for_org", "assigned", "in_progress", "resolved",
    name="reportstatus", create_type=False,
)
mediatype = postgresql.ENUM("photo", "video", "audio", name="mediatype", create_type=False)


def upgrade() -> None:
    bind = op.get_bind()
    for enum in (userrole, severity, reportstatus, mediatype):
        enum.create(bind, checkfirst=True)

    op.create_table(
        "category",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sqlmodel.sql.sqltypes.AutoString(length=100), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("name"),
    )

    op.create_table(
        "area",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sqlmodel.sql.sqltypes.AutoString(length=100), nullable=False),
        sa.Column("city", sqlmodel.sql.sqltypes.AutoString(length=100), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("name", "city", name="uq_area_name_city"),
    )
    op.create_index(op.f("ix_area_city"), "area", ["city"], unique=False)

    op.create_table(
        "user",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sqlmodel.sql.sqltypes.AutoString(length=100), nullable=False),
        sa.Column("email", sqlmodel.sql.sqltypes.AutoString(length=255), nullable=False),
        sa.Column("password_hash", sqlmodel.sql.sqltypes.AutoString(length=255), nullable=False),
        sa.Column("role", userrole, nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_user_email"), "user", ["email"], unique=True)

    op.create_table(
        "organizationprofile",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("organization_name", sqlmodel.sql.sqltypes.AutoString(length=150), nullable=False),
        sa.Column("org_type", sqlmodel.sql.sqltypes.AutoString(length=50), nullable=True),
        sa.Column("description", sqlmodel.sql.sqltypes.AutoString(), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_organizationprofile_user_id"), "organizationprofile", ["user_id"], unique=True)

    op.create_table(
        "coverage",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("organization_id", sa.Integer(), nullable=False),
        sa.Column("category_id", sa.Integer(), nullable=False),
        sa.Column("area_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["organization_id"], ["organizationprofile.id"]),
        sa.ForeignKeyConstraint(["category_id"], ["category.id"]),
        sa.ForeignKeyConstraint(["area_id"], ["area.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("organization_id", "category_id", "area_id", name="uq_coverage_org_category_area"),
    )
    op.create_index(op.f("ix_coverage_organization_id"), "coverage", ["organization_id"], unique=False)
    op.create_index("ix_coverage_category_area", "coverage", ["category_id", "area_id"], unique=False)

    op.create_table(
        "report",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("title", sqlmodel.sql.sqltypes.AutoString(length=200), nullable=False),
        sa.Column("description", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("category_id", sa.Integer(), nullable=False),
        sa.Column("area_id", sa.Integer(), nullable=False),
        sa.Column("severity", severity, nullable=False),
        sa.Column("address", sqlmodel.sql.sqltypes.AutoString(length=255), nullable=True),
        sa.Column("status", reportstatus, nullable=False),
        sa.Column("reporter_id", sa.Integer(), nullable=False),
        sa.Column("organization_id", sa.Integer(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["category_id"], ["category.id"]),
        sa.ForeignKeyConstraint(["area_id"], ["area.id"]),
        sa.ForeignKeyConstraint(["reporter_id"], ["user.id"]),
        sa.ForeignKeyConstraint(["organization_id"], ["organizationprofile.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_report_category_id"), "report", ["category_id"], unique=False)
    op.create_index(op.f("ix_report_area_id"), "report", ["area_id"], unique=False)
    op.create_index(op.f("ix_report_status"), "report", ["status"], unique=False)
    op.create_index(op.f("ix_report_reporter_id"), "report", ["reporter_id"], unique=False)
    op.create_index(op.f("ix_report_organization_id"), "report", ["organization_id"], unique=False)
    op.create_index(op.f("ix_report_created_at"), "report", ["created_at"], unique=False)

    op.create_table(
        "reportmedia",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("report_id", sa.Integer(), nullable=False),
        sa.Column("file_url", sqlmodel.sql.sqltypes.AutoString(length=500), nullable=False),
        sa.Column("file_type", mediatype, nullable=False),
        sa.Column("uploaded_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["report_id"], ["report.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_reportmedia_report_id"), "reportmedia", ["report_id"], unique=False)

    op.create_table(
        "statushistory",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("report_id", sa.Integer(), nullable=False),
        sa.Column("status", reportstatus, nullable=False),
        sa.Column("note", sqlmodel.sql.sqltypes.AutoString(), nullable=True),
        sa.Column("changed_by_id", sa.Integer(), nullable=False),
        sa.Column("timestamp", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["changed_by_id"], ["user.id"]),
        sa.ForeignKeyConstraint(["report_id"], ["report.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_statushistory_report_id"), "statushistory", ["report_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_statushistory_report_id"), table_name="statushistory")
    op.drop_table("statushistory")
    op.drop_index(op.f("ix_reportmedia_report_id"), table_name="reportmedia")
    op.drop_table("reportmedia")
    op.drop_index(op.f("ix_report_created_at"), table_name="report")
    op.drop_index(op.f("ix_report_organization_id"), table_name="report")
    op.drop_index(op.f("ix_report_reporter_id"), table_name="report")
    op.drop_index(op.f("ix_report_status"), table_name="report")
    op.drop_index(op.f("ix_report_area_id"), table_name="report")
    op.drop_index(op.f("ix_report_category_id"), table_name="report")
    op.drop_table("report")
    op.drop_index("ix_coverage_category_area", table_name="coverage")
    op.drop_index(op.f("ix_coverage_organization_id"), table_name="coverage")
    op.drop_table("coverage")
    op.drop_index(op.f("ix_organizationprofile_user_id"), table_name="organizationprofile")
    op.drop_table("organizationprofile")
    op.drop_index(op.f("ix_user_email"), table_name="user")
    op.drop_table("user")
    op.drop_index(op.f("ix_area_city"), table_name="area")
    op.drop_table("area")
    op.drop_table("category")

    bind = op.get_bind()
    for enum in (mediatype, reportstatus, severity, userrole):
        enum.drop(bind, checkfirst=True)