type GroupRelation = {
    artist: Artist;
    active: boolean;
}

type Artist = {
    id: number;
    name: string;
    image?: string | null;
    description?: string | null;
    members?: GroupRelation[];
    groups?: GroupRelation[];
    updated?: string | null;
    collection_updated?: string | null;
}

export default Artist;