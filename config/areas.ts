/** Only confirmed coverage belongs in this public catalogue. */
interface ServiceArea {
  name: string;
  approved: boolean;
  primary?: boolean;
  phaseNote?: string;
  example?: { id: string; label: string };
}

const coverage: ServiceArea[] = [
  { name: "Bahria Town Lahore", approved: true, primary: true },
  { name: "Bahria Orchard", approved: true, primary: true },
  { name: "Lake City", approved: true, example: { id: "p14", label: "Parking shed" } },
  {
    name: "DHA Lahore",
    approved: true,
    phaseNote: "Please check availability for your phase.",
    example: { id: "p2", label: "Phase 6 office partitions" },
  },
  { name: "Valencia Town", approved: true, example: { id: "p11", label: "Replacement windows" } },
  { name: "Fazaia Housing Scheme", approved: true },
  { name: "Johar Town", approved: true },
  { name: "Askari 11", approved: true },
  { name: "Zaitoon Colony", approved: true },
];

export const serviceAreas = coverage.filter((area) => area.approved);
export const primaryCity = "Lahore";

// These are enquiry choices only. Keep them out of approved coverage and JSON-LD.
export const visitRequests = [
  "Canal Garden", "Sukh Chayn Gardens", "Izmir Town", "Jubilee Town", "LDA Avenue 1",
  "DHA Rahbar", "DHA EME", "Etihad Town", "New Lahore City", "Wapda Town",
  "AWT Housing Scheme", "NFC Phase 2", "Sui Gas Housing Society Phase 2",
];

export const areaChoices = [...serviceAreas.map(({ name }) => name), ...visitRequests];
export const areaCode = (name: string) => name.toLowerCase().replaceAll(" ", "-");
