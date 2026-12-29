from django.core.management.base import BaseCommand
from records.models import Record
from records.services.record import update_record


class Command(BaseCommand):
    help = "Loads extra info to all records"

    def add_arguments(self, parser):
        parser.add_argument("limit", type=int, help="Limit number of updated records")

    def handle(self, *args, **options):
        records = Record.objects.filter(updated__isnull=True)[: options["limit"]]
        queued_count = 0
        for record in records:
            _, queued = queueService.enqueue_job("record_update", record.id, True)
            if queued:
                queued_count += 1
        self.stdout.write(f"Enqueued {queued_count} records for update.")
