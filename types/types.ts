export interface Photo {
  id: string;
  title: string;
  url: string;
  thumbnail: boolean;
}

export type PhotoSection = "gallery" | "sax";
