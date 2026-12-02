from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import inspect, text

from app.core.config import Settings
from app.database.session import (
    check_database_connection,
    create_db_engine,
    dispose_database,
    get_db,
    init_database,
)


def test_database_engine_and_session_lifecycle() -> None:
    settings = Settings(
        ENVIRONMENT="test",
        DATABASE_URL="sqlite+pysqlite:///:memory:",
    )
    engine = init_database(settings)
    try:
        assert check_database_connection(engine) is True

        gen = get_db()
        session = next(gen)
        result = session.execute(text("SELECT 1")).scalar_one()
        assert result == 1
        gen.close()
    finally:
        dispose_database()


def test_database_health_check_handles_unreachable_engine() -> None:
    bad_settings = Settings(
        ENVIRONMENT="test",
        DATABASE_URL="postgresql+psycopg://bad:bad@127.0.0.1:59999/none?connect_timeout=1",
    )
    bad_engine = create_db_engine(bad_settings)
    try:
        assert check_database_connection(bad_engine) is False
    finally:
        bad_engine.dispose()


def test_alembic_upgrade_head_runs_cleanly(tmp_path: Path, monkeypatch) -> None:
    db_file = tmp_path / "alembic_verify.db"
    db_url = f"sqlite+pysqlite:///{db_file}"
    monkeypatch.setenv("DATABASE_URL", db_url)

    # Clear cached settings so alembic/env.py reads the temporary DATABASE_URL
    from app.core.config import get_settings

    get_settings.cache_clear()
    try:
        backend_dir = Path(__file__).resolve().parents[2]
        alembic_cfg = Config(str(backend_dir / "alembic.ini"))
        alembic_cfg.set_main_option("script_location", str(backend_dir / "alembic"))
        command.upgrade(alembic_cfg, "head")

        engine = create_db_engine(Settings(DATABASE_URL=db_url))
        try:
            tables = inspect(engine).get_table_names()
            assert "alembic_version" in tables
        finally:
            engine.dispose()
    finally:
        get_settings.cache_clear()

