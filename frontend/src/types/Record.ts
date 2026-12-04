import type Artist from "./Artist";

export type ArtistRelation = {
    anv?: string | null;
    artist: Artist;
    delimiter?: string | null;
}

export type Format = {
    name: string;
    qty: number | null;
}

export type Listen = {
    html: string;
    icon?: string | null;
    name?: string | null;
    type: string;
}

export type Track = {
    artists?: ArtistRelation[];
    name: string;
    position: string;
}

type Record = {
    addedDate: string | null;
    artists: ArtistRelation[];
    cached: boolean;
    cover: string | null;
    formats: Format[];
    genres: string[];
    id: number;
    listens: Listen[];
    master: number | null;
    name: string;
    price: string | null;
    release_country: string | null;
    release_year: number | null;
    thumbnail: string | null;
    tracks: Track[];
    updated: string | null;
    year: number | null;
}

export default Record;