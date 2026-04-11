export interface PersonRecord {
  id: string;
  name: string;
  idNumber: string;
  phone: string;
  nationality: string;
  status: 'clean' | 'suspect' | 'wanted';
  lastLocation: string;
  lastLocationCoords: [number, number];
  vehicles: string[];
  notes: { timestamp: string; text: string }[];
}

export interface VehicleRecord {
  id: string;
  plate: string;
  type: string;
  color: string;
  make: string;
  model: string;
  ownerName: string;
  ownerId: string;
  flagged: boolean;
  lastSeen: string;
  lastSeenCoords: [number, number];
  lastSeenTime: string;
}

export const mockPersons: PersonRecord[] = [
  {
    id: "1", name: "אחמד חסן אל-מנסור", idNumber: "312456789", phone: "050-1234567",
    nationality: "פלסטיני", status: "wanted", lastLocation: "ג'נין",
    lastLocationCoords: [32.4611, 35.2998], vehicles: ["45-678-90"],
    notes: [{ timestamp: "2026-04-09T14:30:00", text: "נצפה באזור מחסום גלבוע" }]
  },
  {
    id: "2", name: "מוחמד עלי יוסף", idNumber: "287654321", phone: "052-9876543",
    nationality: "ירדני", status: "suspect", lastLocation: "עמאן (מעבר אלנבי)",
    lastLocationCoords: [31.8742, 35.5456], vehicles: [],
    notes: [{ timestamp: "2026-04-08T09:15:00", text: "ביקורת גבול — עבר בדיקה מורחבת" }]
  },
  {
    id: "3", name: "יוסי כהן", idNumber: "123456789", phone: "054-1112233",
    nationality: "ישראלי", status: "clean", lastLocation: "תל אביב",
    lastLocationCoords: [32.0853, 34.7818], vehicles: ["12-345-67"],
    notes: []
  },
  {
    id: "4", name: "פאטמה אבו-סעיד", idNumber: "298765432", phone: "058-4445566",
    nationality: "ישראלית", status: "clean", lastLocation: "חיפה",
    lastLocationCoords: [32.7940, 34.9896], vehicles: ["78-901-23"],
    notes: [{ timestamp: "2026-04-07T16:00:00", text: "בדיקה שגרתית — תקין" }]
  },
  {
    id: "5", name: "חאלד מוסא ראשיד", idNumber: "345678901", phone: "053-7778899",
    nationality: "לבנוני", status: "wanted", lastLocation: "צור (דרום לבנון)",
    lastLocationCoords: [33.2705, 35.1968], vehicles: ["L-45678"],
    notes: [
      { timestamp: "2026-04-06T08:00:00", text: "מודיעין — קשר לארגון חיזבאללה" },
      { timestamp: "2026-04-09T11:30:00", text: "עדכון — נצפה בקרבת הגבול" }
    ]
  },
];

export const mockVehicles: VehicleRecord[] = [
  {
    id: "v1", plate: "45-678-90", type: "רכב פרטי", color: "שחור", make: "BMW", model: "X5",
    ownerName: "אחמד חסן אל-מנסור", ownerId: "1", flagged: true,
    lastSeen: "ג'נין — כביש 60", lastSeenCoords: [32.4611, 35.2998], lastSeenTime: "2026-04-09T14:25:00"
  },
  {
    id: "v2", plate: "12-345-67", type: "רכב פרטי", color: "לבן", make: "Toyota", model: "Corolla",
    ownerName: "יוסי כהן", ownerId: "3", flagged: false,
    lastSeen: "תל אביב — אבן גבירול", lastSeenCoords: [32.0853, 34.7818], lastSeenTime: "2026-04-10T08:00:00"
  },
  {
    id: "v3", plate: "78-901-23", type: "רכב פרטי", color: "כסף", make: "Hyundai", model: "Tucson",
    ownerName: "פאטמה אבו-סעיד", ownerId: "4", flagged: false,
    lastSeen: "חיפה — דרך העצמאות", lastSeenCoords: [32.7940, 34.9896], lastSeenTime: "2026-04-10T07:30:00"
  },
  {
    id: "v4", plate: "99-111-22", type: "משאית", color: "אפור", make: "Mercedes", model: "Actros",
    ownerName: "לא ידוע", ownerId: "", flagged: true,
    lastSeen: "מחסום חוורה", lastSeenCoords: [32.3226, 35.1647], lastSeenTime: "2026-04-09T22:15:00"
  },
];

export const israelCities: { name: string; coords: [number, number]; district: string }[] = [
  { name: "תל אביב", coords: [32.0853, 34.7818], district: "מרכז" },
  { name: "ירושלים", coords: [31.7683, 35.2137], district: "ירושלים" },
  { name: "חיפה", coords: [32.7940, 34.9896], district: "צפון" },
  { name: "באר שבע", coords: [31.2530, 34.7915], district: "דרום" },
  { name: "אשדוד", coords: [31.8040, 34.6553], district: "דרום" },
  { name: "נתניה", coords: [32.3215, 34.8532], district: "שרון" },
  { name: "אשקלון", coords: [31.6688, 34.5743], district: "דרום" },
  { name: "ראשון לציון", coords: [31.9730, 34.7925], district: "מרכז" },
  { name: "פתח תקווה", coords: [32.0841, 34.8878], district: "מרכז" },
  { name: "נצרת", coords: [32.6996, 35.3035], district: "צפון" },
  { name: "עכו", coords: [32.9272, 35.0764], district: "צפון" },
  { name: "טבריה", coords: [32.7922, 35.5312], district: "צפון" },
  { name: "אילת", coords: [29.5577, 34.9519], district: "דרום" },
  { name: "קריית שמונה", coords: [33.2075, 35.5714], district: "צפון" },
  { name: "צפת", coords: [32.9646, 35.4960], district: "צפון" },
  { name: "עפולה", coords: [32.6100, 35.2894], district: "צפון" },
  { name: "הרצליה", coords: [32.1667, 34.8333], district: "שרון" },
  { name: "רמת גן", coords: [32.0680, 34.8246], district: "מרכז" },
  { name: "חולון", coords: [32.0158, 34.7875], district: "מרכז" },
  { name: "בת ים", coords: [32.0236, 34.7503], district: "מרכז" },
  { name: "שדרות", coords: [31.5250, 34.5964], district: "דרום" },
  { name: "דימונה", coords: [31.0700, 35.0300], district: "דרום" },
  { name: "כרמיאל", coords: [32.9119, 35.3061], district: "צפון" },
  { name: "מודיעין", coords: [31.8969, 35.0104], district: "מרכז" },
];

export type ThreatLevel = 'routine' | 'elevated' | 'high' | 'emergency';

export const threatLevelConfig: Record<ThreatLevel, { label: string; color: string; bgClass: string }> = {
  routine: { label: 'שגרה', color: 'hsl(145, 63%, 42%)', bgClass: 'bg-nsoc-green' },
  elevated: { label: 'מוגבר', color: 'hsl(48, 100%, 50%)', bgClass: 'bg-nsoc-gold' },
  high: { label: 'גבוה', color: 'hsl(30, 100%, 50%)', bgClass: 'bg-orange-500' },
  emergency: { label: 'חירום', color: 'hsl(0, 72%, 51%)', bgClass: 'bg-nsoc-red' },
};
