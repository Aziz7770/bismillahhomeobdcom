// Meta matches `ct` (city) and `st` (state) against English place names, not Bengali text.
// Customers pick a Bengali district, so map it to the English district name (sent as `ct`) and its division (sent as `st`).
// Both the browser Pixel and the server CAPI event use this one function so the two channels stay identical for deduplication.

const DIVISIONS = {
  dhaka: "dhaka",
  chittagong: "chittagong",
  rajshahi: "rajshahi",
  khulna: "khulna",
  barisal: "barisal",
  sylhet: "sylhet",
  rangpur: "rangpur",
  mymensingh: "mymensingh",
} as const;
type Division = (typeof DIVISIONS)[keyof typeof DIVISIONS];

// Bengali district (as listed in bd-locations.ts) -> [district in lowercase English with no spaces, division].
// Spellings follow the names Meta's location data uses (Chittagong, Comilla, Barisal, Bogra, Jessore, ...).
const GEO: Record<string, [string, Division]> = {
  "কক্সবাজার": ["coxsbazar", "chittagong"],
  "কিশোরগঞ্জ": ["kishoreganj", "dhaka"],
  "কুমিল্লা": ["comilla", "chittagong"],
  "কুষ্টিয়া": ["kushtia", "khulna"],
  "কুড়িগ্রাম": ["kurigram", "rangpur"],
  "খাগড়াছড়ি": ["khagrachhari", "chittagong"],
  "খুলনা": ["khulna", "khulna"],
  "গাইবান্ধা": ["gaibandha", "rangpur"],
  "গাজীপুর": ["gazipur", "dhaka"],
  "গোপালগঞ্জ": ["gopalganj", "dhaka"],
  "চট্টগ্রাম": ["chittagong", "chittagong"],
  "চাঁদপুর": ["chandpur", "chittagong"],
  "চাঁপাইনবাবগঞ্জ": ["chapainawabganj", "rajshahi"],
  "চুয়াডাঙ্গা": ["chuadanga", "khulna"],
  "জামালপুর": ["jamalpur", "mymensingh"],
  "জয়পুরহাট": ["joypurhat", "rajshahi"],
  "ঝালকাঠি": ["jhalokati", "barisal"],
  "ঝিনাইদহ": ["jhenaidah", "khulna"],
  "টাঙ্গাইল": ["tangail", "dhaka"],
  "ঠাকুরগাঁও": ["thakurgaon", "rangpur"],
  "ঢাকা": ["dhaka", "dhaka"],
  "দিনাজপুর": ["dinajpur", "rangpur"],
  "নওগাঁ": ["naogaon", "rajshahi"],
  "নড়াইল": ["narail", "khulna"],
  "নরসিংদী": ["narsingdi", "dhaka"],
  "নাটোর": ["natore", "rajshahi"],
  "নারায়ণগঞ্জ": ["narayanganj", "dhaka"],
  "নীলফামারী": ["nilphamari", "rangpur"],
  "নেত্রকোণা": ["netrokona", "mymensingh"],
  "নোয়াখালী": ["noakhali", "chittagong"],
  "পঞ্চগড়": ["panchagarh", "rangpur"],
  "পটুয়াখালী": ["patuakhali", "barisal"],
  "পাবনা": ["pabna", "rajshahi"],
  "পিরোজপুর": ["pirojpur", "barisal"],
  "ফরিদপুর": ["faridpur", "dhaka"],
  "ফেনী": ["feni", "chittagong"],
  "বগুড়া": ["bogra", "rajshahi"],
  "বরগুনা": ["barguna", "barisal"],
  "বরিশাল": ["barisal", "barisal"],
  "বাগেরহাট": ["bagerhat", "khulna"],
  "বান্দরবান": ["bandarban", "chittagong"],
  "ব্রাহ্মণবাড়িয়া": ["brahmanbaria", "chittagong"],
  "ভোলা": ["bhola", "barisal"],
  "মাগুরা": ["magura", "khulna"],
  "মাদারীপুর": ["madaripur", "dhaka"],
  "মানিকগঞ্জ": ["manikganj", "dhaka"],
  "মুন্সিগঞ্জ": ["munshiganj", "dhaka"],
  "মেহেরপুর": ["meherpur", "khulna"],
  "মৌলভীবাজার": ["moulvibazar", "sylhet"],
  "ময়মনসিংহ": ["mymensingh", "mymensingh"],
  "যশোর": ["jessore", "khulna"],
  "রংপুর": ["rangpur", "rangpur"],
  "রাঙ্গামাটি": ["rangamati", "chittagong"],
  "রাজবাড়ী": ["rajbari", "dhaka"],
  "রাজশাহী": ["rajshahi", "rajshahi"],
  "লক্ষ্মীপুর": ["lakshmipur", "chittagong"],
  "লালমনিরহাট": ["lalmonirhat", "rangpur"],
  "শরীয়তপুর": ["shariatpur", "dhaka"],
  "শেরপুর": ["sherpur", "mymensingh"],
  "সাতক্ষীরা": ["satkhira", "khulna"],
  "সিরাজগঞ্জ": ["sirajganj", "rajshahi"],
  "সিলেট": ["sylhet", "sylhet"],
  "সুনামগঞ্জ": ["sunamganj", "sylhet"],
  "হবিগঞ্জ": ["habiganj", "sylhet"],
};

/** Meta `ct` / `st` values (lowercase English, unhashed) for a Bengali district; empty when the district is unknown. */
export function metaGeo(district?: string): { ct?: string; st?: string } {
  const hit = GEO[(district ?? "").trim().normalize("NFC")];
  return hit ? { ct: hit[0], st: hit[1] } : {};
}
