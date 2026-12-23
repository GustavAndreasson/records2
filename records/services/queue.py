import json
from django_redis import get_redis_connection

QUEUE_KEY = "records2:sync_queue"
PENDING_KEY = "records2:sync_pending"
STATUS_PREFIX = "records2:sync_status:"
STATUS_TTL_SECONDS = 300


def make_job_key(job_type: str, target: str | int) -> str:
    return f"{job_type}:{target}"


def enqueue_job(
    job_type: str, target: str | int, session_key: str | None = None
) -> tuple[str, bool]:
    conn = get_redis_connection("default")
    job_key = make_job_key(job_type, target)
    if conn.sadd(PENDING_KEY, job_key):
        set_job_status(job_key, "queued")
        conn.rpush(
            QUEUE_KEY,
            json.dumps(
                {
                    "type": job_type,
                    "target": str(target),
                    "session_key": session_key,
                }
            ),
        )
        return job_key, True
    return job_key, False


def set_job_status(job_key: str, status: str) -> None:
    conn = get_redis_connection("default")
    conn.set(f"{STATUS_PREFIX}{job_key}", status, ex=STATUS_TTL_SECONDS)


def get_job_status(job_key: str) -> str | None:
    conn = get_redis_connection("default")
    raw = conn.get(f"{STATUS_PREFIX}{job_key}")
    return raw.decode("utf-8") if raw else None
