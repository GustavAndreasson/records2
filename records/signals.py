from django.db import transaction
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.core.cache import cache
from records.services import queue as queueService
from .models import Record


@receiver(post_save, sender=Record)
def save_record(sender, instance, created, **kwargs):
    if not created:
        cache.delete(instance.get_cache_key())

@receiver(post_save, sender=Record)
def enqueue_new_record_update(sender, instance, created, **kwargs):
    if created and instance.updated is None:
        record_id = instance.id
        transaction.on_commit(
            lambda: queueService.enqueue_job("record_update", record_id, True)
        )