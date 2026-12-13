from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

# We install `psycopg` (v3), not the older `psycopg2` — it has prebuilt
# wheels for newer Python versions and doesn't need local build tools.
# SQLAlchemy defaults a plain "postgresql://" URL to the psycopg2 driver,
# so we rewrite it to explicitly request psycopg3 instead.
db_url = settings.database_url
if db_url.startswith("postgresql://") and "+psycopg" not in db_url:
    db_url = db_url.replace("postgresql://", "postgresql+psycopg://", 1)

engine = create_engine(db_url, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
