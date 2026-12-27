from django.shortcuts import get_object_or_404
from django.http import HttpResponse, HttpResponseNotFound
from django.views.decorators.http import require_POST
from django.core.paginator import Paginator
import json

from ..models import DiscogsUser, UserRecords
from .. import discogs
import records.services.collection as collection_service
from records.services import queue as queue_service


@require_POST
def load_collection(request, username):
    payload = json.loads(request.body)
    user, created = DiscogsUser.objects.get_or_create(username=username)
    if created:
        if not discogs.is_collection_available(username):
            DiscogsUser.objects.filter(username=username).delete()
            return HttpResponseNotFound()
        else:
            job_key, _ = queue_service.enqueue_job("collection", user.username)
            return HttpResponse(
                json.dumps(
                    {
                        "data": {},
                        "syncStatus": queue_service.get_job_status(job_key) or "queued",
                        "jobKey": job_key,
                        "pagination": {
                            "page": 1,
                            "pagesize": int(payload.get("pagesize", 100)),
                            "pagecount": 0,
                            "nextpage": None,
                            "previouspage": None,
                        },
                    }
                ),
                content_type="application/json",
                status=202,
            )
    pagesize = int(payload.get("pagesize", 100))
    page = int(payload.get("page", 1))
    urs = UserRecords.objects.filter(user=user)
    records_paginator = Paginator(urs, pagesize)
    records_page = records_paginator.get_page(page)
    collection = {}
    for ur in records_page.object_list:
        collection[ur.record.id] = ur.record.to_dict()
        collection[ur.record.id]["addedDate"] = str(ur.added_date)
    return HttpResponse(
        json.dumps(
            {
                "data": collection,
                "pagination": {
                    "page": page,
                    "pagesize": pagesize,
                    "pagecount": records_paginator.num_pages,
                    "nextpage": records_page.next_page_number() if records_page.has_next() else None,
                    "previouspage": records_page.previous_page_number() if records_page.has_previous() else None,
                },
            }
        )
    )


@require_POST
def update_collection(request, username):
    user = get_object_or_404(DiscogsUser, username=username)
    job_key, queued = queue_service.enqueue_job("collection", user.username)
    return HttpResponse(
        json.dumps({"status": "queued" if queued else "already_queued", "jobKey": job_key}),
        content_type="application/json",
        status=202,
    )

