from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    mongodb_uri: str
    mongodb_db: str = "tfqx"

    host_username: str = "host"
    host_password: str = Field(min_length=8)
    jwt_secret: str = Field(min_length=32)
    jwt_expire_minutes: int = 480

    cors_origins: str = "http://localhost:3000"
    # Legacy: uploads used to be saved in this folder. Files now live in MongoDB GridFS (app/storage.py);
    # this folder is only read as a fallback for files from before, and by scripts/migrate_uploads_to_gridfs.py.
    upload_dir: str = "uploads"
    max_upload_mb: int = 15
    # Cap on the total size of stored files (GridFS). 400 leaves room for the data itself on MongoDB
    # Atlas's free M0 tier, which has 512 MB in all.
    max_storage_mb: int = 400

    # Interactive API docs (/docs, /redoc) and the schema (/openapi.json). Off unless set to true:
    # they list every endpoint, host-only ones included. Turn on for local development.
    docs_enabled: bool = False

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

@lru_cache
def get_settings() -> Settings:
    return Settings()