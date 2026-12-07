""""added active flag to cloudaccount"

Revision ID: d2b6e9f4a1c7
Revises: c4f1a8e2b7d3
Create Date: 2026-11-13 10:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'd2b6e9f4a1c7'
down_revision = 'c4f1a8e2b7d3'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('cloudaccount',
                  sa.Column('active', sa.Boolean(), nullable=False,
                            server_default=sa.true()))


def downgrade():
    op.drop_column('cloudaccount', 'active')
