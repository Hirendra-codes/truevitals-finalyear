export interface SubscriptionPlan {
  id: "basic" | "plus" | "family";
  name: string;
  priceInr: number;
  minutesPerMonth: number;
  emergencyCalls: string;
  tagline: string;
  popular?: boolean;
  features: string[];
}

export interface UserSubscription {
  userId: string;
  planId: SubscriptionPlan["id"];
  planName: string;
  priceInr: number;
  totalMinutes: number;
  remainingMinutes: number;
  activatedAt: string;
  renewsAt: string;
}

export interface RegisteredDoctor {
  id: string;
  name: string;
  specialty: string;
  registrationId: string;
  hospital: string;
  city: string;
  phone: string;
  languages: string;
  emergencyAvailable: boolean;
  availableNow: boolean;
}

const SUBSCRIPTIONS_KEY = "truevitals_subscriptions_v1";
const DOCTORS_KEY = "truevitals_doctors_v1";
export const CARE_CHANGE_EVENT = "truevitals-care-change";

export const INDIAN_PLANS: SubscriptionPlan[] = [
  {
    id: "basic",
    name: "Care Basic",
    priceInr: 299,
    minutesPerMonth: 30,
    emergencyCalls: "Standard Queue",
    tagline: "Essential monthly doctor access for routine checkups & vitals review.",
    features: [
      "30 mins/month direct doctor voice & tele-consult",
      "Access to verified General Physicians (+91 numbers)",
      "Unlimited TrueVitals AI symptom & report guidance",
      "Digital prescription & vitals summary log",
    ],
  },
  {
    id: "plus",
    name: "Care Plus",
    priceInr: 699,
    minutesPerMonth: 120,
    emergencyCalls: "2 Priority Emergency Calls / mo",
    tagline: "Complete specialist access with priority emergency doctor connect.",
    popular: true,
    features: [
      "120 mins/month direct doctor consultation time",
      "Full directory of Specialists & Emergency Physicians",
      "Direct +91 doctor numbers with instant call connect",
      "2 Priority Emergency Doctor callbacks per month",
    ],
  },
  {
    id: "family",
    name: "Family & Emergency 24/7",
    priceInr: 1299,
    minutesPerMonth: 300,
    emergencyCalls: "Unlimited 24/7 Emergency Hotline",
    tagline: "Round-the-clock emergency physician hotline for up to 4 family members.",
    features: [
      "300 mins/month shared family doctor talk-time",
      "24/7 Emergency Trauma & Cardiac doctor direct line",
      "Under 3-minute emergency doctor callback guarantee",
      "Covers up to 4 family profiles under one plan",
    ],
  },
];

const DEFAULT_DOCTORS: RegisteredDoctor[] = [
  {
    id: "doc_1",
    name: "Dr. Aarav Sharma",
    specialty: "Emergency & Critical Care",
    registrationId: "NMC-KA-48291",
    hospital: "Manipal Heart & Trauma Center",
    city: "Bengaluru, Karnataka",
    phone: "+91 98450 22104",
    languages: "English, Hindi, Kannada",
    emergencyAvailable: true,
    availableNow: true,
  },
  {
    id: "doc_2",
    name: "Dr. Priya Nair",
    specialty: "General Physician & Internal Medicine",
    registrationId: "NMC-MH-73910",
    hospital: "Apollo Spectra Clinic",
    city: "Mumbai, Maharashtra",
    phone: "+91 98201 64319",
    languages: "English, Hindi, Marathi",
    emergencyAvailable: true,
    availableNow: true,
  },
  {
    id: "doc_3",
    name: "Dr. Rohan Kulkarni",
    specialty: "Interventional Cardiologist",
    registrationId: "NMC-KA-31904",
    hospital: "Narayana Institute of Cardiac Sciences",
    city: "Bengaluru, Karnataka",
    phone: "+91 99001 88412",
    languages: "English, Kannada, Hindi",
    emergencyAvailable: true,
    availableNow: true,
  },
  {
    id: "doc_4",
    name: "Dr. Ananya Deshmukh",
    specialty: "Pediatrics & Family Care",
    registrationId: "NMC-DL-60528",
    hospital: "Max Smart Super Speciality",
    city: "New Delhi, Delhi",
    phone: "+91 98112 70945",
    languages: "English, Hindi",
    emergencyAvailable: false,
    availableNow: true,
  },
];

function emitCareChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CARE_CHANGE_EVENT));
  }
}

export function getRegisteredDoctors(): RegisteredDoctor[] {
  if (typeof window === "undefined") return DEFAULT_DOCTORS;
  try {
    const raw = window.localStorage.getItem(DOCTORS_KEY);
    if (!raw) {
      window.localStorage.setItem(DOCTORS_KEY, JSON.stringify(DEFAULT_DOCTORS));
      return DEFAULT_DOCTORS;
    }
    return JSON.parse(raw) as RegisteredDoctor[];
  } catch {
    return DEFAULT_DOCTORS;
  }
}

export function registerNewDoctor(input: {
  name: string;
  specialty: string;
  registrationId: string;
  hospital: string;
  city: string;
  phone: string;
  languages: string;
  emergencyAvailable: boolean;
}): { ok: true; doctor: RegisteredDoctor } | { ok: false; error: string } {
  const name = input.name.trim();
  const phone = input.phone.trim();
  const registrationId = input.registrationId.trim();

  if (name.length < 3) {
    return { ok: false, error: "Please enter the doctor's full name." };
  }
  if (registrationId.length < 4) {
    return { ok: false, error: "Please enter a valid NMC / State Medical Council ID." };
  }
  if (phone.replace(/\D/g, "").length < 10) {
    return { ok: false, error: "Please enter a valid 10-digit Indian phone number." };
  }

  const formattedPhone = phone.startsWith("+91") ? phone : `+91 ${phone.replace(/^0+/, "")}`;

  const newDoctor: RegisteredDoctor = {
    id: `doc_${Date.now()}`,
    name: name.startsWith("Dr.") ? name : `Dr. ${name}`,
    specialty: input.specialty.trim() || "General Physician",
    registrationId,
    hospital: input.hospital.trim() || "TrueVitals Partner Clinic",
    city: input.city.trim() || "Bengaluru, Karnataka",
    phone: formattedPhone,
    languages: input.languages.trim() || "English, Hindi",
    emergencyAvailable: input.emergencyAvailable,
    availableNow: true,
  };

  const existing = getRegisteredDoctors();
  window.localStorage.setItem(DOCTORS_KEY, JSON.stringify([newDoctor, ...existing]));
  emitCareChange();
  return { ok: true, doctor: newDoctor };
}

function getAllSubscriptions(): Record<string, UserSubscription> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(SUBSCRIPTIONS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, UserSubscription>) : {};
  } catch {
    return {};
  }
}

export function getUserSubscription(userId: string | undefined): UserSubscription | null {
  if (!userId) return null;
  const all = getAllSubscriptions();
  return all[userId] ?? null;
}

export function subscribeUserToPlan(
  userId: string,
  planId: SubscriptionPlan["id"]
): UserSubscription {
  const plan = INDIAN_PLANS.find((p) => p.id === planId) ?? INDIAN_PLANS[1];
  const now = new Date();
  const nextMonth = new Date(now);
  nextMonth.setDate(now.getDate() + 30);

  const sub: UserSubscription = {
    userId,
    planId: plan.id,
    planName: plan.name,
    priceInr: plan.priceInr,
    totalMinutes: plan.minutesPerMonth,
    remainingMinutes: plan.minutesPerMonth,
    activatedAt: now.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    renewsAt: nextMonth.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
  };

  const all = getAllSubscriptions();
  all[userId] = sub;
  window.localStorage.setItem(SUBSCRIPTIONS_KEY, JSON.stringify(all));
  emitCareChange();
  return sub;
}

export function consumeConsultationMinutes(
  userId: string,
  minutesUsed: number
): UserSubscription | null {
  const all = getAllSubscriptions();
  const current = all[userId];
  if (!current) return null;

  const updated: UserSubscription = {
    ...current,
    remainingMinutes: Math.max(0, current.remainingMinutes - minutesUsed),
  };
  all[userId] = updated;
  window.localStorage.setItem(SUBSCRIPTIONS_KEY, JSON.stringify(all));
  emitCareChange();
  return updated;
}
