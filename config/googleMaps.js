// This Place ID and the Maps feature in the existing embed resolve to the same shop.
export const placeId = "ChIJoYH72u9VGDkR7vsklhvroBE";
const feature = "0x391855efdafb81a1:0x11a0eb1b9624fbee";
const maps = "https://www.google.com/maps";

export function googleLinks(name, locality) {
  const label = encodeURIComponent(name + ", " + locality);
  return {
    profileUrl: "https://share.google/1j5jT7IOCHHjdOAM9",
    placeId,
    placeUrl: maps + "/search/?api=1&query=" + label + "&query_place_id=" + placeId,
    directionsUrl: maps + "/dir/?api=1&destination=" + label + "&destination_place_id=" + placeId,
    reviewsUrl: maps + "/place//data=!4m4!3m3!1s" + feature + "!9m1!1b1",
    writeUrl: "https://search.google.com/local/writereview?placeid=" + placeId,
  };
}
