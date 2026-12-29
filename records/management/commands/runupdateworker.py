import json
import logging
import time
import redis
from django.core.management.base import BaseCommand
from django.db import close_old_connections
from django_redis import get_redis_connection

from records import progress
from records.models import Artist, DiscogsUser, Record
from records.services import artist as artist_service
from records.services import collection as collection_service
from records.services import record as record_service
from records.services.queue import (
    PENDING_KEY,
    HIGH_QUEUE_KEY,
    LOW_QUEUE_KEY,
    make_job_key,
    set_job_status,
)

logger = logging.getLogger(__name__)


class Command(BaseCommand):
    help = "Process queued collection and artist release sync jobs from Redis"

    def handle(self, *args, **options):
        self.stdout.write("Listening for sync jobs on Redis...")

        while True:
            try:
                conn = get_redis_connection("default")
                item = conn.blpop([HIGH_QUEUE_KEY, LOW_QUEUE_KEY], timeout=2)
            except redis.exceptions.TimeoutError:
                continue
            except redis.exceptions.ConnectionError:
                logger.warning("Lost connection to Redis, retrying in 3s...")
                time.sleep(3)
                continue

            if not item:
                continue

            _, raw_payload = item
            payload = json.loads(raw_payload.decode("utf-8"))
            job_type = payload["type"]
            target = payload["target"]
            job_key = make_job_key(job_type, target)

            close_old_connections()
            set_job_status(job_key, "running")
            progress.init(job_key, ["discogs", "create"])

            try:
                if job_type == "collection":
                    self.stdout.write("Running collection update for " + target)
                    user = DiscogsUser.objects.get(username=target)
                    ok = collection_service.update_collection(user)
                    set_job_status(job_key, "done" if ok else "error")
                elif job_type == "artist_releases":
                    self.stdout.write("Running collect artist releases for " + target)
                    artist = Artist.objects.get(id=int(target))
                    ok = artist_service.collect_artist_releases(artist)
                    set_job_status(job_key, "done" if ok else "error")
                elif job_type == "record_update":
                    self.stdout.write("Running record update for " + target)
                    record = Record.objects.get(id=int(target))
                    ok = record_service.update_record(record)
                    set_job_status(job_key, "done" if ok else "error")
                else:
                    logger.warning("Unknown sync job type: %s", job_type)
                    set_job_status(job_key, "error")
            except Exception:
                logger.exception("Sync job failed: %s", job_key)
                set_job_status(job_key, "error")
            finally:
                progress.clear_processes(["create", "discogs"])
                conn.srem(PENDING_KEY, job_key)
                close_old_connections()
