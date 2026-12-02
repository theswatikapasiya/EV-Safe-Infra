import logging
from collections.abc import Generator

from sqlalchemy import Engine, create_engine, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import Settings, get_settings

logger = logging.getLogger("evsafeinfra.database")

_engine: Engine | None = None
_session_factory: sessionmaker[Session] | None = None


def create_db_engine(settings: Settings | None = None) -> Engine:
    """Create a configured SQLAlchemy 2.x Engine."""
    cfg = settings or get_settings()
    connect_args: dict[str, object] = {}

    if cfg.DATABASE_URL.startswith("sqlite"):
        connect_args["check_same_thread"] = False

    return create_engine(
        cfg.DATABASE_URL,
        pool_pre_ping=True,
        echo=False,
        connect_args=connect_args,
    )


def init_database(settings: Settings | None = None) -> Engine:
    """Initialize global engine and session factory for application lifespan."""
    global _engine, _session_factory
    _engine = create_db_engine(settings)
    _session_factory = sessionmaker(
        bind=_engine,
        autoflush=False,
        autocommit=False,
        expire_on_commit=False,
        class_=Session,
    )
    return _engine


def dispose_database() -> None:
    """Dispose the global database engine cleanly on shutdown."""
    global _engine, _session_factory
    if _engine is not None:
        _engine.dispose()
    _engine = None
    _session_factory = None


def get_session_factory() -> sessionmaker[Session]:
    """Return initialized session factory, initializing lazily if needed."""
    global _session_factory
    if _session_factory is None:
        init_database()
    assert _session_factory is not None
    return _session_factory


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a scoped SQLAlchemy session."""
    session_factory = get_session_factory()
    db = session_factory()
    try:
        yield db
    finally:
        db.close()


def check_database_connection(engine: Engine | None = None) -> bool:
    """Validate database connectivity using a lightweight SELECT 1 probe."""
    target_engine = engine or _engine
    if target_engine is None:
        return False

    try:
        with target_engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True
    except SQLAlchemyError as exc:
        logger.warning("Database health check failed (%s).", type(exc).__name__)
        return False

