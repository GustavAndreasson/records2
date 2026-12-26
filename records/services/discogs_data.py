from django.db import models
from ..discogs_models import (DiscogsRelease, DiscogsMaster, DiscogsArtist, DiscogsLabel)


def __get_data(id_list: list[str], DiscogsModel: type[models.Model]) -> dict[str, models.Model]:
    entities = {}
    for entity_id in id_list:
        try:
            if entity_id.isdigit():
                entities[entity_id] = DiscogsModel.objects.get(id=int(entity_id))
            else:
                entities[entity_id] = DiscogsModel.objects.get(sname=entity_id[:30].lower())
        except (DiscogsModel.DoesNotExist, DiscogsModel.MultipleObjectsReturned):
            pass
    return entities


def get_releases(release_list: list[str]) -> dict[str, DiscogsRelease]:
    return __get_data(release_list, DiscogsRelease)


def get_masters(master_list: list[str]) -> dict[str, DiscogsMaster]:
    return __get_data(master_list, DiscogsMaster)


def get_artists(artist_list: list[str]) -> dict[str, DiscogsArtist]:
    return __get_data(artist_list, DiscogsArtist)


def get_labels(label_list: list[str]) -> dict[str, DiscogsLabel]:
    return __get_data(label_list, DiscogsLabel)