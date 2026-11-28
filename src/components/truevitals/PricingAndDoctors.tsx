import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  BadgeCheck,
  Building2,
  Check,
  Clock,
  Lock,
  Phone,
  PhoneCall,
  PlusCircle,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { AUTH_CHANGE_EVENT, getCurrentUser, type TrueVitalsUser } from "@/lib/auth";
import {
  CARE_CHANGE_EVENT,
  INDIAN_PLANS,
  consumeConsultationMinutes,
  getRegisteredDoctors,
  getUserSubscription,
  registerNewDoctor,
  subscribeUserToPlan,
  type RegisteredDoctor,
  type SubscriptionPlan,
  type UserSubscription,
} from "@/lib/subscriptions";

export function PricingAndDoctors() {
  const navigate = useNavigate();
  const [user, setUser] = useState<TrueVitalsUser | null>(null);
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [doctors, setDoctors] = useState<RegisteredDoctor[]>([]);
  const [activeTab, setActiveTab] = useState<"plans" | "doctors" | "register-doctor">("plans");
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [callBanner, setCallBanner] = useState<string | null>(null);

  const [docName, setDocName] = useState("");
  const [docSpecialty, setDocSpecialty] = useState("General Physician & Internal Medicine");
  const [docRegId, setDocRegId] = useState("");
  const [docHospital, setDocHospital] = useState("");
  const [docCity, setDocCity] = useState("Bengaluru, Karnataka");
  const [docPhone, setDocPhone] = useState("");
  const [docLanguages, setDocLanguages] = useState("English, Hindi, Kannada");
  const [docEmergency, setDocEmergency] = useState(true);
  const [docError, setDocError] = useState("");
  const [docSuccess, setDocSuccess] = useState("");

  useEffect(() => {
    const syncAll = () => {
      const current = getCurrentUser();
      setUser(current);
      setSubscription(getUserSubscription(current?.id));
      setDoctors(getRegisteredDoctors());
      if (current && !docName) {
        setDocName(current.fullName);
      }
    };
    syncAll();
    window.addEventListener(AUTH_CHANGE_EVENT, syncAll);
    window.addEventListener(CARE_CHANGE_EVENT, syncAll);
    window.addEventListener("storage", syncAll);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncAll);
      window.removeEventListener(CARE_CHANGE_EVENT, syncAll);
      window.removeEventListener("storage", syncAll);
    };
  }, [docName]);

  const handleSelectPlan = (plan: SubscriptionPlan) => {
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    const sub = subscribeUserToPlan(user.id, plan.id);
    setSubscription(sub);
    setCallBanner(
      `${plan.name} (₹${plan.priceInr}/mo) activated! ${plan.minutesPerMonth} consultation minutes unlocked.`
    );
    setActiveTab("doctors");
  };

  const handleStartCall = (doctor: RegisteredDoctor, isEmergency: boolean) => {
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    if (!subscription) {
      setActiveTab("plans");
      setCallBanner("Activate a monthly care plan below to unlock direct +91 doctor numbers.");
      return;
    }
    if (subscription.remainingMinutes < 5) {
      setActiveTab("plans");
      setCallBanner("Your monthly talk-time is below 5 mins. Renew or upgrade your plan to continue calling.");
      return;
    }

    const minutesBilled = isEmergency ? 10 : 5;
    consumeConsultationMinutes(user.id, minutesBilled);
    setCallBanner(
      `${isEmergency ? "EMERGENCY PRIORITY LINE" : "Direct Consultation"} connected with ${doctor.name} (${doctor.phone}) • ${minutesBilled} mins logged.`
    );
  };

  const handleDoctorRegister = (e: FormEvent) => {
    e.preventDefault();
    setDocError("");
    setDocSuccess("");
    const result = registerNewDoctor({
      name: docName,
      specialty: docSpecialty,
      registrationId: docRegId,
      hospital: docHospital,
      city: docCity,
      phone: docPhone,
      languages: docLanguages,
      emergencyAvailable: docEmergency,
    });
    if (!result.ok) {
      setDocError(result.error);
      return;
    }
    setDocSuccess(`${result.doctor.name} is now live in the TrueVitals Doctor Directory!`);
    setDocRegId("");
    setDocHospital("");
    setDocPhone("");
    setActiveTab("doctors");
  };

  const visibleDoctors = emergencyOnly
    ? doctors.filter((d) => d.emergencyAvailable)
    : doctors;

  const canViewNumbers = Boolean(user && (subscription || user.role === "Doctor"));

  return (
    <section id="pricing" className="relative py-20 sm:py-28 scroll-mt-24">
      <div className="page-shell">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/80 bg-sky-50/90 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-sky-700">
            <Sparkles size={13} className="text-sky-600" />
            India Tele-Care & Emergency Doctor Access
          </div>
          <h2 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
            Monthly Care Plans &{" "}
            <span className="bg-gradient-to-r from-sky-500 to-blue-600 bg-clip-text text-transparent">
              Direct Doctor Line
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 font-medium">
            Subscribe monthly in INR to unlock dedicated talk-time with NMC-registered Indian physicians and 24/7 emergency doctor contacts.
          </p>
        </div>

        {subscription && user && (
          <div className="mx-auto mt-8 max-w-4xl rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/90 via-white to-sky-50/90 p-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-emerald-600 text-white grid place-items-center shrink-0">
                <BadgeCheck size={20} />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">
                  Active Plan: {subscription.planName} (₹{subscription.priceInr}/month)
                </div>
                <div className="text-xs text-slate-600">
                  Valid till {subscription.renewsAt} • Direct +91 doctor numbers unlocked
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-right">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Talk-Time Left
                </div>
                <div className="text-sm font-extrabold text-sky-700">
                  {subscription.remainingMinutes} / {subscription.totalMinutes} mins
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("doctors")}
                className="rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 transition-colors cursor-pointer"
              >
                Call a Doctor
              </button>
            </div>
          </div>
        )}

        {callBanner && (
          <div className="mx-auto mt-6 max-w-4xl rounded-2xl border border-sky-200 bg-sky-50/95 px-5 py-3.5 flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-sky-950 shadow-xs">
            <div className="flex items-center gap-2.5">
              <PhoneCall size={17} className="text-sky-600 shrink-0" />
              <span>{callBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setCallBanner(null)}
              className="text-xs font-bold text-sky-700 hover:text-sky-900 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="mt-9 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("plans")}
            className={`rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "plans"
                ? "bg-slate-950 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/70"
            }`}
          >
            1. Monthly Subscription Plans (₹)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("doctors")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "doctors"
                ? "bg-sky-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/70"
            }`}
          >
            <Stethoscope size={15} />
            2. Registered Doctors & Emergency Contacts ({doctors.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("register-doctor")}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "register-doctor"
                ? "bg-blue-700 text-white shadow-sm"
                : "bg-blue-50 text-blue-800 border border-blue-200/80 hover:bg-blue-100/80"
            }`}
          >
            <PlusCircle size={15} />
            Doctor Portal: Register Number
          </button>
        </div>

        {activeTab === "plans" && (
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {INDIAN_PLANS.map((plan) => {
              const isCurrent = subscription?.planId === plan.id;
              return (
                <div
                  key={plan.id}
                  className={`relative rounded-3xl p-7 sm:p-8 transition-all flex flex-col justify-between ${
                    plan.popular
                      ? "border-2 border-sky-500 bg-gradient-to-b from-sky-50/80 via-white to-white shadow-xl shadow-sky-500/10"
                      : "border border-slate-200/90 bg-white/90 shadow-sm"
                  }`}
                >
                  {plan.popular && (
                    <span className="absolute -top-3.5 right-6 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm">
                      Most Popular in India
                    </span>
                  )}

                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-extrabold text-slate-900">{plan.name}</h3>
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-100/80 px-2.5 py-1 text-[11px] font-bold text-sky-800">
                        <Clock size={12} /> {plan.minutesPerMonth} mins/mo
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                      {plan.tagline}
                    </p>

                    <div className="mt-6 flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold tracking-tight text-slate-900">
                        ₹{plan.priceInr.toLocaleString("en-IN")}
                      </span>
                      <span className="text-sm font-medium text-slate-500">/ month</span>
                    </div>

                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200/80 px-2.5 py-1 text-[11px] font-semibold text-amber-900">
                      <ShieldAlert size={13} className="text-amber-600" />
                      {plan.emergencyCalls}
                    </div>

                    <ul className="mt-6 space-y-3 border-t border-slate-100 pt-6">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <span className="mt-0.5 size-4 rounded-full bg-sky-100 text-sky-600 grid place-items-center shrink-0">
                            <Check size={11} strokeWidth={3} />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectPlan(plan)}
                    className={`mt-8 w-full rounded-full py-3 px-5 text-sm font-semibold transition-all cursor-pointer ${
                      isCurrent
                        ? "bg-emerald-600 text-white"
                        : plan.popular
                        ? "bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white shadow-md shadow-sky-500/20"
                        : "bg-slate-950 hover:bg-slate-800 text-white"
                    }`}
                  >
                    {isCurrent
                      ? "Current Active Plan (Renew)"
                      : user
                      ? `Subscribe to ${plan.name}`
                      : "Sign In to Subscribe"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "doctors" && (
          <div className="mt-10">
            <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-5 py-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Verified Indian Doctors & Emergency Contact Directory
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {canViewNumbers
                    ? "Your account has verified access. Tap Call Now to dial or log consultation minutes."
                    : "Doctor +91 numbers are masked until you activate a monthly care plan."}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setEmergencyOnly(!emergencyOnly)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    emergencyOnly
                      ? "bg-red-600 text-white border-red-600"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-red-50 hover:text-red-700"
                  }`}
                >
                  <AlertTriangle size={13} />
                  {emergencyOnly ? "Showing 24/7 Emergency Only" : "Filter: 24/7 Emergency"}
                </button>
                {!canViewNumbers && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("plans")}
                    className="rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-4 py-1.5 cursor-pointer"
                  >
                    Unlock Numbers
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {visibleDoctors.map((doc) => {
                const maskedPhone = `${doc.phone.slice(0, 7)} XXXXX`;
                return (
                  <div
                    key={doc.id}
                    className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-lg font-extrabold text-slate-900">
                              {doc.name}
                            </h4>
                            <BadgeCheck size={16} className="text-sky-600 shrink-0" />
                          </div>
                          <p className="text-xs font-semibold text-sky-700 mt-0.5">
                            {doc.specialty}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Available Now
                          </span>
                          {doc.emergencyAvailable && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-[10px] font-bold text-red-700">
                              <ShieldAlert size={11} /> 24/7 Emergency
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                        <div className="flex items-center gap-2">
                          <Building2 size={14} className="text-slate-400 shrink-0" />
                          <span>
                            {doc.hospital} • {doc.city}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Stethoscope size={14} className="text-slate-400 shrink-0" />
                          <span>
                            Reg ID: <strong className="text-slate-800">{doc.registrationId}</strong> • Languages: {doc.languages}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {canViewNumbers ? (
                            <Phone size={15} className="text-emerald-600" />
                          ) : (
                            <Lock size={15} className="text-slate-400" />
                          )}
                          <span className="font-mono text-sm font-bold text-slate-900">
                            {canViewNumbers ? doc.phone : maskedPhone}
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {canViewNumbers ? "Verified +91 Direct" : "Subscription Required"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {canViewNumbers ? (
                        <>
                          <a
                            href={`tel:${doc.phone.replace(/\s+/g, "")}`}
                            onClick={() => handleStartCall(doc, false)}
                            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold py-2.5 px-4 transition-colors"
                          >
                            <PhoneCall size={14} /> Consult Call (5 mins)
                          </a>
                          {doc.emergencyAvailable && (
                            <a
                              href={`tel:${doc.phone.replace(/\s+/g, "")}`}
                              onClick={() => handleStartCall(doc, true)}
                              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold py-2.5 px-4 transition-colors"
                            >
                              <AlertTriangle size={14} /> Emergency Call
                            </a>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveTab("plans")}
                          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold py-2.5 px-4 transition-colors cursor-pointer"
                        >
                          <Lock size={13} /> Activate Monthly Plan to Call
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "register-doctor" && (
          <div className="mx-auto mt-10 max-w-2xl rounded-3xl border border-slate-200/90 bg-white p-7 sm:p-9 shadow-sm">
            <div className="flex items-center gap-3 mb-5">
              <div className="size-11 rounded-2xl bg-blue-600 text-white grid place-items-center">
                <Stethoscope size={22} />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Register Doctor Consultation Number
                </h3>
                <p className="text-xs text-slate-500">
                  Verified Indian doctors can list their +91 direct consultation & emergency contact number for TrueVitals subscribers.
                </p>
              </div>
            </div>

            {docError && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                {docError}
              </div>
            )}

            {docSuccess && (
              <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                {docSuccess}
              </div>
            )}

            <form onSubmit={handleDoctorRegister} className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Doctor Full Name
                </label>
                <input
                  type="text"
                  required
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="Dr. Vikramaditya Rao"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  NMC / State Council Reg. ID
                </label>
                <input
                  type="text"
                  required
                  value={docRegId}
                  onChange={(e) => setDocRegId(e.target.value)}
                  placeholder="NMC-KA-59201"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Specialty
                </label>
                <select
                  value={docSpecialty}
                  onChange={(e) => setDocSpecialty(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
                >
                  <option>General Physician & Internal Medicine</option>
                  <option>Emergency & Critical Care</option>
                  <option>Interventional Cardiologist</option>
                  <option>Pediatrics & Family Care</option>
                  <option>Pulmonology & Respiratory Care</option>
                  <option>Diabetology & Endocrinology</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Direct +91 Consultation Number
                </label>
                <input
                  type="tel"
                  required
                  value={docPhone}
                  onChange={(e) => setDocPhone(e.target.value)}
                  placeholder="+91 98450 11223"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Hospital / Clinic Name
                </label>
                <input
                  type="text"
                  required
                  value={docHospital}
                  onChange={(e) => setDocHospital(e.target.value)}
                  placeholder="Fortis Hospital"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  City & State
                </label>
                <input
                  type="text"
                  required
                  value={docCity}
                  onChange={(e) => setDocCity(e.target.value)}
                  placeholder="Bengaluru, Karnataka"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Languages Spoken
                </label>
                <input
                  type="text"
                  value={docLanguages}
                  onChange={(e) => setDocLanguages(e.target.value)}
                  placeholder="English, Hindi, Kannada"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>

              <label className="sm:col-span-2 flex items-center gap-2.5 rounded-xl border border-red-200/80 bg-red-50/60 px-4 py-3 text-xs font-semibold text-red-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={docEmergency}
                  onChange={(e) => setDocEmergency(e.target.checked)}
                  className="size-4 accent-red-600"
                />
                Available for 24/7 Priority Emergency Patient Calls
              </label>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  className="w-full rounded-full bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-sm font-semibold py-3 px-5 shadow-md transition-all cursor-pointer"
                >
                  Publish Number to TrueVitals Directory
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
