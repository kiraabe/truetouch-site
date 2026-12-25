export type Moment = {
  id: string;
  label: string;
  time: string;
  image: string;
  objectPosition: string;
  alt: string;
};

export type Room = {
  id: string;
  name: string;
  view: string;
  description: string;
  image: string;
  alt: string;
  price: number;
  size: string;
  maxGuests: number;
};
