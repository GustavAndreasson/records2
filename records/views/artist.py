from django.shortcuts import get_object_or_404
from django.http import HttpResponse
from django.views.decorators.http import require_GET, require_POST
from django.core.paginator import Paginator
from urllib.parse import unquote
import json

from ..models import Artist, RecordArtists
import records.services.artist as artist_service
from records.services import queue as queue_service
from .. import progress


@require_GET
def get_artist(request, artist_id):
    artist = get_object_or_404(Artist, id=artist_id)
    return HttpResponse(json.dumps(artist.to_dict()))


@require_POST
def update_artist(request, artist_id):
    artist = get_object_or_404(Artist, id=artist_id)
    artist_service.update_artist(artist)
    return HttpResponse(json.dumps(artist.to_dict()))


@require_POST
def load_artist_releases(request, artist_id):
    payload = json.loads(request.body)
    artist = get_object_or_404(Artist, id=artist_id)
    if artist.collection_updated is None:
        job_key, _ = queue_service.enqueue_job("artist_releases", artist.id)
        status = queue_service.get_job_status(job_key)
        if status not in ("done", "error"):
            if status not in ("queued", "running"):
                job_key, _ = queueService.enqueue_job("artist_releases", artist.id)
                status = "queued"
            return HttpResponse(
                json.dumps(
                    {
                        "data": {},
                        "syncStatus": status,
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
    ras = RecordArtists.objects.filter(artist=artist).order_by("record__id")
    records_paginator = Paginator(ras, pagesize)
    records_page = records_paginator.get_page(page)
    collection = {}
    for ur in records_page.object_list:
        collection[ur.record.id] = ur.record.to_dict()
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
def update_artist_releases(request, artist_id):
    artist = get_object_or_404(Artist, id=artist_id)
    job_key, queued = queue_service.enqueue_job("artist_releases", artist.id)
    return HttpResponse(
        json.dumps({"status": "queued" if queued else "already_queued", "jobKey": job_key}),
        content_type="application/json",
        status=202,
    )


@require_GET
def get_artist_autocomplete(request):
    artist_start = unquote(request.GET.get("q", ""))
    list_length = int(unquote(request.GET.get("l", "5")))
    if len(artist_start) < 2:
        return HttpResponse("[]")
    artists = Artist.objects.filter(sname__istartswith=artist_start[:20]).order_by("sname")
    return HttpResponse(json.dumps([artist.to_dict(False) for artist in artists[:list_length]]))
