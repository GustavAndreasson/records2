from django.http import HttpResponse
from django.views.decorators.http import require_GET

from urllib.parse import unquote
from records.services.discogs_data import (get_releases, get_masters, get_artists, get_labels)
import json


@require_GET
def get_multiple_data(request):
    artist_list_str = unquote(request.GET.get("artists", ""))
    artist_list = artist_list_str.split(",") if len(artist_list_str) > 0 else []
    artists = get_artists(artist_list)
    label_list_str = unquote(request.GET.get("labels", ""))
    label_list = label_list_str.split(",") if len(label_list_str) > 0 else []
    labels = get_labels(label_list)
    release_list_str = unquote(request.GET.get("releases", ""))
    release_list = release_list_str.split(",") if len(release_list_str) > 0 else []
    releases = get_releases(release_list)
    master_list_str = unquote(request.GET.get("masters", ""))
    master_list = master_list_str.split(",") if len(master_list_str) > 0 else []
    masters = get_masters(master_list)
    return HttpResponse(
        json.dumps(
            {
                "artists": {id: {"id": artist.id, "name": artist.name} for (id, artist) in artists.items()},
                "releases": {id: {"id": release.id, "name": release.title} for (id, release) in releases.items()},
                "masters": {id: {"id": master.id, "name": master.title} for (id, master) in masters.items()},
                "labels": {id: {"id": label.id, "name": label.name} for (id, label) in labels.items()},
            }
        )
    )
