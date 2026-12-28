export interface MatchProfile {
  id: string;
  name: string;
  age: number;
  gender: "Bride" | "Groom";
  height: string;
  religion: string;
  community: string;
  education: string;
  occupation: string;
  location: string;
  maritalStatus: string;
  photo: string;
  about: string;
  family: string;
  income: string;
  verified: boolean;
}

const portrait = (id: string, width = 720) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;

export const MATCH_PROFILES: MatchProfile[] = [
  { id: "RTN-10421", name: "Ananya Sharma", age: 27, gender: "Bride", height: "5' 5\"", religion: "Hindu", community: "Brahmin", education: "MBA, IIM Bangalore", occupation: "Product Manager", location: "Bengaluru, Karnataka", maritalStatus: "Never married", photo: portrait("photo-1683107695974-98a9fddb249a"), about: "A curious, warm-hearted professional who loves Carnatic music, Sunday brunches and discovering new places. Family and kindness matter deeply to me.", family: "Close-knit, well-educated family in Mysuru.", income: "₹18–25 lakh", verified: true },
  { id: "RTN-10438", name: "Arjun Mehta", age: 30, gender: "Groom", height: "5' 11\"", religion: "Hindu", community: "Gujarati", education: "MS, Carnegie Mellon", occupation: "Software Architect", location: "Pune, Maharashtra", maritalStatus: "Never married", photo: portrait("photo-1729157661483-ed21901ed892"), about: "An easy-going engineer who enjoys trail walks, indie films and making a mean masala chai. Looking forward to building a thoughtful partnership.", family: "Warm family with roots in Ahmedabad.", income: "₹35–45 lakh", verified: true },
  { id: "RTN-10452", name: "Ishita Rao", age: 26, gender: "Bride", height: "5' 4\"", religion: "Hindu", community: "Konkani", education: "B.Arch, CEPT", occupation: "Architect", location: "Mumbai, Maharashtra", maritalStatus: "Never married", photo: portrait("photo-1708534246051-7f47b279e94b"), about: "I find joy in old buildings, ocean air and hosting friends. Hoping to meet someone grounded, generous and excited about life's little adventures.", family: "Progressive family from Mangaluru.", income: "₹12–18 lakh", verified: true },
  { id: "RTN-10467", name: "Rohan Kapoor", age: 31, gender: "Groom", height: "6' 0\"", religion: "Hindu", community: "Punjabi Khatri", education: "CA, ICAI", occupation: "Chartered Accountant", location: "New Delhi, Delhi", maritalStatus: "Never married", photo: portrait("photo-1742981365880-698cfb84492d"), about: "A finance professional who is happiest around family, good food and a close cricket match. I value honesty, humour and mutual growth.", family: "Affectionate Punjabi family in Delhi.", income: "₹28–35 lakh", verified: true },
  { id: "RTN-10481", name: "Kavya Nair", age: 28, gender: "Bride", height: "5' 6\"", religion: "Hindu", community: "Nair", education: "MD, AIIMS", occupation: "Paediatrician", location: "Hyderabad, Telangana", maritalStatus: "Never married", photo: portrait("photo-1758518729466-827cd8293992"), about: "A doctor with a soft spot for rescue dogs, classical dance and slow mornings. I hope to share a life with someone compassionate and sincere.", family: "Supportive family from Kochi.", income: "₹20–28 lakh", verified: true },
  { id: "RTN-10502", name: "Dev Malhotra", age: 29, gender: "Groom", height: "5' 10\"", religion: "Hindu", community: "Punjabi", education: "B.Tech, IIT Delhi", occupation: "Founder, Clean Energy", location: "Gurugram, Haryana", maritalStatus: "Never married", photo: portrait("photo-1764546373114-2d7a87221733"), about: "Building a cleaner future and trying not to burn my sourdough. I love mountain drives, family game nights and big-picture conversations.", family: "Business family with a modern outlook.", income: "₹40–55 lakh", verified: true },
  { id: "RTN-10519", name: "Meera Iyer", age: 28, gender: "Bride", height: "5' 3\"", religion: "Hindu", community: "Tamil Iyer", education: "MSc, University of Madras", occupation: "UX Researcher", location: "Chennai, Tamil Nadu", maritalStatus: "Never married", photo: portrait("photo-1761125135357-99cbe52a6271"), about: "Thoughtful by nature, with a love for books, filter coffee and long conversations. I believe the best relationships make room for both people to grow.", family: "Traditional values, open-minded family.", income: "₹14–20 lakh", verified: true },
  { id: "RTN-10533", name: "Aditya Kulkarni", age: 32, gender: "Groom", height: "5' 9\"", religion: "Hindu", community: "Maratha", education: "MBA, ISB Hyderabad", occupation: "Marketing Director", location: "Mumbai, Maharashtra", maritalStatus: "Never married", photo: portrait("photo-1480429370139-e0132c086e2a"), about: "A people-first leader who loves live music, Sunday cycling and cooking for friends. Looking for a best friend to share life's next chapter.", family: "Three generations living close by in Nashik.", income: "₹32–42 lakh", verified: true },
  { id: "RTN-10547", name: "Sana Khan", age: 27, gender: "Bride", height: "5' 5\"", religion: "Muslim", community: "Sunni", education: "LLM, NALSAR", occupation: "Corporate Lawyer", location: "Bengaluru, Karnataka", maritalStatus: "Never married", photo: portrait("photo-1584339312444-6952d098e152"), about: "Ambitious at work and relaxed at home. I love contemporary art, weekend cooking and finding new bookstores. Family values and respect come first.", family: "Kind, close family from Lucknow.", income: "₹16–24 lakh", verified: true },
  { id: "RTN-10560", name: "Neil Fernandes", age: 30, gender: "Groom", height: "5' 11\"", religion: "Christian", community: "Goan Catholic", education: "BDS, Manipal", occupation: "Dentist", location: "Goa", maritalStatus: "Never married", photo: portrait("photo-1712425718137-491250cfde88"), about: "Equal parts beach person and homebody. I enjoy football, live gigs and being the designated cook in the family.", family: "Warm family with a love for music and hosting.", income: "₹18–26 lakh", verified: true },
  { id: "RTN-10578", name: "Pooja Desai", age: 29, gender: "Bride", height: "5' 4\"", religion: "Hindu", community: "Gujarati Jain", education: "M.Des, NID Ahmedabad", occupation: "Design Lead", location: "Ahmedabad, Gujarat", maritalStatus: "Never married", photo: portrait("photo-1708534419572-6e6614a53ca1"), about: "Designer, amateur gardener and collector of tiny notebooks. I value empathy, family time and making a home feel like a warm welcome.", family: "Proud, close-knit Jain family.", income: "₹15–22 lakh", verified: true },
  { id: "RTN-10591", name: "Vikram Sethi", age: 33, gender: "Groom", height: "6' 1\"", religion: "Hindu", community: "Khatri", education: "MEng, University of Toronto", occupation: "Civil Engineer", location: "Toronto, Canada", maritalStatus: "Never married", photo: portrait("photo-1557862921-37829c790f19", 900), about: "Designing bridges by day, hiking trails by weekend. I hope to meet someone kind and independent who enjoys both travel and a quiet evening in.", family: "Indian family settled in Chandigarh.", income: "₹45–60 lakh", verified: true },
];

export interface MembershipPlan {
  id: string;
  name: string;
  months: number;
  originalPrice: number;
  price: number;
  perMonth: number;
  contacts: string;
  livePasses: string;
  standout: boolean;
  directContact: boolean;
  tag?: string;
}

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  { id: "gold", name: "Gold", months: 3, originalPrice: 4540, price: 681, perMonth: 227, contacts: "Up to 50 contact numbers", livePasses: "5 Shaadi Live passes worth ₹2,500", standout: false, directContact: false },
  { id: "gold-plus", name: "Gold Plus", months: 3, originalPrice: 5560, price: 834, perMonth: 278, contacts: "Up to 75 contact numbers; unlimited for accepted matches", livePasses: "6 Shaadi Live passes worth ₹3,000", standout: true, directContact: false },
  { id: "diamond", name: "Diamond", months: 6, originalPrice: 6520, price: 978, perMonth: 163, contacts: "Up to 100 contact numbers", livePasses: "8 Shaadi Live passes worth ₹4,000", standout: false, directContact: false },
  { id: "diamond-plus", name: "Diamond Plus", months: 6, originalPrice: 8199, price: 1230, perMonth: 205, contacts: "Up to 100 contacts; unlimited for accepted matches", livePasses: "9 Shaadi Live passes worth ₹4,500", standout: true, directContact: true, tag: "Top seller" },
  { id: "platinum-plus", name: "Platinum Plus", months: 12, originalPrice: 13304, price: 1995, perMonth: 166, contacts: "Up to 200 contacts; unlimited for accepted matches", livePasses: "15 Shaadi Live passes worth ₹7,500", standout: true, directContact: true, tag: "Best value" },
];

export interface PlanAccess {
  isPaid: boolean;
  planId: string | null;
  planName: string;
  visibleProfiles: number;
  canMessage: boolean;
}

export const FREE_VISIBLE_PROFILES = 2;

const PLAN_PROFILE_LIMITS: Record<string, number> = {
  gold: 4,
  "gold-plus": 6,
  diamond: 8,
  "diamond-plus": 10,
  "platinum-plus": 12,
};

export function getPlanAccess(planId: string | null | undefined): PlanAccess {
  const plan = MEMBERSHIP_PLANS.find((item) => item.id === planId);
  const limit = plan ? PLAN_PROFILE_LIMITS[plan.id] : undefined;
  if (!plan || !limit) {
    return { isPaid: false, planId: null, planName: "Free", visibleProfiles: Math.min(FREE_VISIBLE_PROFILES, MATCH_PROFILES.length), canMessage: false };
  }
  return { isPaid: true, planId: plan.id, planName: plan.name, visibleProfiles: Math.min(limit, MATCH_PROFILES.length), canMessage: true };
}

export function getVisibleProfileIds(planId: string | null | undefined, ownProfileId?: string): string[] {
  const { visibleProfiles } = getPlanAccess(planId);
  return MATCH_PROFILES.filter((profile) => profile.id !== ownProfileId).slice(0, visibleProfiles).map((profile) => profile.id);
}