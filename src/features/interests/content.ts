export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w185";
export const INTERIS_BASE = "https://interis.gorkemkaryol.dev";

export interface AlbumItem {
  title: string;
  artist: string;
  image: string;
  url?: string;
}

export const interestsIntro =
  "This page captures the things I keep coming back to. Books, films, and series shape how I think, while basketball and skateboarding keep me moving. Recently, I’ve been building habits around the gym and playing guitar. Slow progress, but consistent.";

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
