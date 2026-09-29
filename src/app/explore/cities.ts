const AREA_LABEL: Record<string, string> = {
  Kathmandu: "Kathmandu",
  Lalitpur: "Lalitpur",
  Bhaktapur: "Bhaktapur",
  Pokhara: "Pokhara",
  Birgunj: "Birgunj",
  Dharan: "Dharan",
  Surkhet: "Surkhet",
  Butwal: "Butwal",
};

export const ALL_CITIES = Object.keys(AREA_LABEL);

export function cityOf(city: string) {
  return AREA_LABEL[city] ?? city;
}