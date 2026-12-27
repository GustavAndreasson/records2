from django.shortcuts import get_object_or_404
from django.http import HttpResponse, Http404
from django.views.decorators.http import require_GET, require_POST
import json

from ..models import Record, Listen, RecordListens
import records.services.record as record_service


@require_GET
def get_record(request, record_id):
    record = get_object_or_404(Record, id=record_id)
    return HttpResponse(json.dumps(record.to_dict()))


@require_POST
def update_record(request, record_id):
    record = get_object_or_404(Record, id=record_id)
    if not record_service.update_record(record):
        raise Http404
    return HttpResponse(json.dumps(record.to_dict()))


@require_POST
def set_record_listen(request, record_id):
    payload = json.loads(request.body)
    listen_name = payload.get("listen_name")
    listen_key = payload.get("listen_key")
    if not listen_key:
        raise Http404
    record = get_object_or_404(Record, id=record_id)
    listen = get_object_or_404(Listen, name=listen_name)
    RecordListens.objects.create(record=record, listen=listen, listen_key=listen_key)
    return HttpResponse(json.dumps(record.to_dict()))
