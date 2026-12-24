from django.urls import path, re_path

from .views import collection
from .views import record
from .views import artist
from .views import multidata
from .views import progress
from .views import rates

app_name = "records"
urlpatterns = [
    re_path(r"^collection/(?P<username>[\w\.\-]+)$", collection.get_collection, name="get_collection"),
    re_path(r"^collection/(?P<username>[\w\.\-]+)/update$", collection.update_collection, name="update_collection"),
    path("record/<int:record_id>", record.get_record, name="get_record"),
    path("record/<int:record_id>/update", record.update_record, name="update_record"),
    re_path(
        r"^record/(?P<record_id>\d+)/set/(?P<listen_name>\w+)/(?P<listen_key>\w+)$",
        record.set_record_listen,
        name="set_record_listen",
    ),
    path("artist/<int:artist_id>", artist.get_artist, name="get_artist"),
    path("artist/<int:artist_id>/update", artist.update_artist, name="update_artist"),
    path("artist/<int:artist_id>/releases", artist.get_artist_releases, name="get_artist_releases"),
    path("artist/<int:artist_id>/releases/update", artist.update_artist_releases, name="update_artist_releases"),
    path("artist/autocomplete", artist.get_artist_autocomplete, name="get_artist_autocomplete"),
    path("multidata", multidata.get_multiple_data, name="get_multiple_data"),
    path("progress", progress.get_progress, name="get_progress"),
    re_path(r"^sync-status/(?P<job_type>[\w_]+)/(?P<target>[\w\.\-]+)$", progress.get_sync_status, name="get_sync_status"),
    re_path(r"^rate/(?P<currency>\w+)$", rates.get_rate, name="get_rate"),
]
