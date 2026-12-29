from django.core.management.base import BaseCommand
from records.models import DiscogsUser
from records.services import queue as queueService


class Command(BaseCommand):
    help = "Updates collections for all users"

    def handle(self, *args, **options):
        users = DiscogsUser.objects.all()
        queued_count = 0
        for user in users:
            _, queued = queueService.enqueue_job("collection", user.username, True)
            if queued:
                queued_count += 1
        self.stdout.write(f"Enqueued {queued_count} collections for update.")
