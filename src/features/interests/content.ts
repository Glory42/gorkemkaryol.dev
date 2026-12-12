export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w185";
export const INTERIS_BASE = "https://interis.gorkemkaryol.dev";

export interface AlbumItem {
  title: string;
  artist: string;
  image: string;
  url?: string;
}

export const interestsIntro =
  "A collection of things that keep me curious and occasionally distracted. Books, films, and series shape how I see the world, while music is always somewhere in the background. Basketball and Gym keep me moving, and lately, cooking and guitar have joined the mix. Always learning something, always finding a new rabbit hole to fall into.";

export const favoriteAlbums: AlbumItem[] = [
  {
    title: "OK Computer",
    artist: "Radiohead",
    image: "/albums/radiohead-ok-computer.webp",
    url: "https://radiohead.com/",
  },
  {
    title: "Grace",
    artist: "Jeff Buckley",
    image: "/albums/jeff-buckley-grace.webp",
    url: "https://jeffbuckley.com/",
  },
];
