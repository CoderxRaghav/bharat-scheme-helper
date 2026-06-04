export type Category =
  | "Student"
  | "Farmer"
  | "Worker"
  | "Business Owner"
  | "Senior Citizen"
  | "Woman"
  | "Other";

export interface Scheme {
  id: string;
  name: string;
  short: string;
  category: Category[];
  ministry: string;
  benefits: string[];
  eligibility: string[];
  documents: string[];
  steps: string[];
  rejectionReasons: string[];
  website: string;
  maxAge?: number;
  minAge?: number;
  maxIncome?: number;
  genders?: ("Male" | "Female" | "Other")[];
  faqs: { q: string; a: string }[];
}

export const SCHEMES: Scheme[] = [
  {
    id: "pm-kisan",
    name: "PM-KISAN Samman Nidhi",
    short: "₹6,000/year direct income support for small & marginal farmers.",
    category: ["Farmer"],
    ministry: "Ministry of Agriculture & Farmers Welfare",
    benefits: [
      "₹6,000 per year in three equal installments of ₹2,000",
      "Direct Benefit Transfer to bank account",
      "No middlemen — paid directly by Government of India",
    ],
    eligibility: [
      "Small & marginal landholding farmer family",
      "Indian citizen with cultivable land in their name",
      "Not an institutional landholder",
    ],
    documents: [
      "Aadhaar Card",
      "Land ownership documents (Khasra/Khatauni)",
      "Bank account passbook",
      "Mobile number linked with Aadhaar",
      "Passport-size photograph",
    ],
    steps: [
      "Visit pmkisan.gov.in and select 'New Farmer Registration'",
      "Enter Aadhaar, mobile and select state",
      "Fill personal, land and bank details",
      "Upload required documents",
      "Submit and note your reference number for status tracking",
    ],
    rejectionReasons: [
      "Aadhaar mismatch with land records",
      "Bank account not linked with Aadhaar",
      "Land records not updated in revenue department",
      "Income tax payee in last assessment year",
    ],
    website: "https://pmkisan.gov.in",
    maxIncome: 200000,
    faqs: [
      { q: "When is the next installment released?", a: "Installments are released every four months — April, August, and December typically." },
      { q: "Can both husband and wife claim PM-KISAN?", a: "No, only one member per family is eligible." },
    ],
  },
  {
    id: "national-scholarship",
    name: "National Scholarship (NSP)",
    short: "Central scholarships for SC/ST/OBC/Minority students from Class 1 to PhD.",
    category: ["Student"],
    ministry: "Ministry of Education",
    benefits: [
      "Up to ₹20,000/year for pre-matric students",
      "Up to ₹1,20,000/year for post-matric & professional courses",
      "Maintenance allowance + tuition + book grant",
    ],
    eligibility: [
      "Indian citizen enrolled in a recognised institution",
      "Family income within scheme threshold",
      "Minimum 50% marks in previous exam (varies by sub-scheme)",
    ],
    documents: [
      "Aadhaar Card",
      "Income certificate (latest)",
      "Caste/Community certificate",
      "Previous year mark sheet",
      "Bank passbook (in student's name)",
      "Bonafide certificate from institution",
    ],
    steps: [
      "Register on scholarships.gov.in with mobile and Aadhaar",
      "Choose applicable scholarship scheme",
      "Fill application, upload documents",
      "Submit for institute verification",
      "Track status with application ID",
    ],
    rejectionReasons: [
      "Income certificate expired or invalid",
      "Mismatch between Aadhaar name and academic records",
      "Bank account not Aadhaar-seeded",
      "Late submission past institute deadline",
    ],
    website: "https://scholarships.gov.in",
    maxAge: 30,
    maxIncome: 250000,
    faqs: [
      { q: "Can I apply for multiple scholarships?", a: "You can apply for one Central + one State scheme per academic year." },
      { q: "When does the portal open?", a: "Typically July–October every year." },
    ],
  },
  {
    id: "ayushman-bharat",
    name: "Ayushman Bharat (PM-JAY)",
    short: "₹5 lakh health cover per family per year for secondary & tertiary care.",
    category: ["Worker", "Senior Citizen", "Other", "Woman"],
    ministry: "Ministry of Health & Family Welfare",
    benefits: [
      "₹5,00,000 health insurance per family per year",
      "Cashless treatment at empanelled hospitals",
      "Covers 1,949 medical procedures",
      "No restrictions on family size or age",
    ],
    eligibility: [
      "Listed in SECC 2011 deprivation criteria, or",
      "Unorganised worker category, or",
      "Senior citizen 70+ (Ayushman Vay Vandana)",
    ],
    documents: [
      "Aadhaar Card",
      "Ration card",
      "Mobile number",
      "Family ID (if state-specific)",
    ],
    steps: [
      "Check eligibility at pmjay.gov.in",
      "Visit nearest CSC or empanelled hospital",
      "Verify identity with Aadhaar",
      "Receive Ayushman card (digital + physical)",
    ],
    rejectionReasons: [
      "Family not in SECC 2011 list",
      "Aadhaar verification failed",
      "Already covered by other government health insurance",
    ],
    website: "https://pmjay.gov.in",
    faqs: [
      { q: "Is there a premium to pay?", a: "No, the scheme is fully funded by the government." },
      { q: "Can I use the card anywhere in India?", a: "Yes, it is portable across all empanelled hospitals nationwide." },
    ],
  },
  {
    id: "aadhaar-update",
    name: "Aadhaar Update",
    short: "Update demographic or biometric details on your existing Aadhaar.",
    category: ["Other", "Student", "Worker", "Farmer", "Senior Citizen", "Woman", "Business Owner"],
    ministry: "UIDAI",
    benefits: [
      "Keep KYC current for banks, scholarships & subsidies",
      "Online demographic update for name, DOB, address, gender",
      "Mandatory biometric update at ages 5 and 15 for children",
    ],
    eligibility: ["Any Indian resident with an existing Aadhaar number"],
    documents: [
      "Original Aadhaar number",
      "Proof of Identity (for name change)",
      "Proof of Address (for address change)",
      "Proof of Date of Birth (for DOB change)",
    ],
    steps: [
      "Visit myaadhaar.uidai.gov.in and log in with OTP",
      "Choose 'Update Aadhaar Online'",
      "Select field, enter new value, upload proof",
      "Pay ₹50 fee online",
      "Note URN to track update request",
    ],
    rejectionReasons: [
      "Document not in UIDAI accepted list",
      "Mismatch between document and submitted value",
      "Poor scan quality",
    ],
    website: "https://myaadhaar.uidai.gov.in",
    faqs: [
      { q: "How long does an update take?", a: "Typically 7–30 days after submission." },
      { q: "Can I change my mobile number online?", a: "No — mobile updates require a visit to an Aadhaar Seva Kendra." },
    ],
  },
  {
    id: "pan-card",
    name: "PAN Card (New / Reprint)",
    short: "Permanent Account Number for income tax, banking and KYC.",
    category: ["Other", "Student", "Worker", "Business Owner"],
    ministry: "Income Tax Department",
    benefits: [
      "Mandatory for income tax filing",
      "Required for bank accounts above ₹50,000",
      "Universal financial identity",
    ],
    eligibility: ["Any Indian citizen or entity"],
    documents: [
      "Aadhaar Card (for instant e-PAN)",
      "Date of birth proof",
      "Address proof",
      "Photograph (for offline)",
    ],
    steps: [
      "Visit incometax.gov.in → Instant e-PAN",
      "Enter Aadhaar number and OTP",
      "Verify and confirm details",
      "Download e-PAN instantly (free)",
    ],
    rejectionReasons: [
      "Aadhaar not linked with mobile",
      "Name mismatch with Aadhaar database",
      "Already have a PAN (duplicate not allowed)",
    ],
    website: "https://www.incometax.gov.in",
    faqs: [
      { q: "Is e-PAN legally valid?", a: "Yes, e-PAN is fully valid for all purposes." },
      { q: "How long does instant e-PAN take?", a: "Usually under 10 minutes." },
    ],
  },
  {
    id: "passport",
    name: "Indian Passport",
    short: "Apply for fresh, renewal or re-issue of Indian passport.",
    category: ["Other", "Student", "Worker", "Business Owner"],
    ministry: "Ministry of External Affairs",
    benefits: ["Internationally recognised travel document", "Proof of Indian citizenship"],
    eligibility: ["Indian citizen with valid identity & address proof"],
    documents: [
      "Aadhaar Card",
      "Birth certificate / 10th mark sheet",
      "Address proof (utility bill / rental agreement)",
      "PAN Card (recommended)",
    ],
    steps: [
      "Register on passportindia.gov.in",
      "Fill application form online",
      "Pay fee and book PSK/POPSK appointment",
      "Visit PSK with originals for verification",
      "Police verification at residence",
      "Passport printed and dispatched",
    ],
    rejectionReasons: [
      "Adverse police verification report",
      "Inconsistent documents",
      "Pending criminal case",
    ],
    website: "https://www.passportindia.gov.in",
    faqs: [
      { q: "Tatkaal vs Normal?", a: "Tatkaal: 1–3 working days, higher fee. Normal: 15–30 days." },
    ],
  },
  {
    id: "income-certificate",
    name: "Income Certificate",
    short: "State-issued certificate of annual family income — required for most welfare schemes.",
    category: ["Student", "Worker", "Farmer", "Other", "Senior Citizen", "Woman"],
    ministry: "State Revenue Department",
    benefits: ["Required for scholarships, EWS quota, reservations, health schemes"],
    eligibility: ["Resident of the issuing state"],
    documents: [
      "Aadhaar Card",
      "Ration card",
      "Salary slip / Form 16 / affidavit of income",
      "Self-declaration",
    ],
    steps: [
      "Visit your state Seva Sindhu / e-District portal",
      "Fill income certificate application",
      "Upload supporting documents",
      "Pay nominal fee",
      "Download digitally signed certificate (7–15 days)",
    ],
    rejectionReasons: ["Insufficient income proof", "Address mismatch"],
    website: "https://services.india.gov.in",
    faqs: [
      { q: "How long is it valid?", a: "Usually 1 year from date of issue." },
    ],
  },
  {
    id: "caste-certificate",
    name: "Caste Certificate (SC/ST/OBC)",
    short: "Official proof of caste category — required for reservations & welfare schemes.",
    category: ["Student", "Other", "Worker"],
    ministry: "State Social Welfare Department",
    benefits: ["Reservation in education, employment and welfare schemes"],
    eligibility: ["Belong to a notified SC/ST/OBC community"],
    documents: [
      "Aadhaar Card",
      "Father's/grandfather's caste certificate (if available)",
      "Address proof",
      "School leaving certificate mentioning caste",
    ],
    steps: [
      "Apply via state e-District portal",
      "Submit documents and self-declaration",
      "Revenue / Tehsil verification",
      "Digital certificate issued (15–30 days)",
    ],
    rejectionReasons: ["Caste not in state's notified list", "Insufficient lineage proof"],
    website: "https://services.india.gov.in",
    faqs: [
      { q: "Is OBC certificate same as OBC-NCL?", a: "OBC-NCL (Non-Creamy Layer) additionally certifies income < ₹8 lakh." },
    ],
  },
  {
    id: "driving-license",
    name: "Driving Licence",
    short: "Apply for learner's licence and permanent driving licence online.",
    category: ["Other", "Student", "Worker"],
    ministry: "Ministry of Road Transport & Highways",
    benefits: ["Legal authorisation to drive in India", "Valid ID proof"],
    eligibility: [
      "16+ for gearless two-wheeler (with parental consent)",
      "18+ for car and geared two-wheeler",
    ],
    documents: [
      "Aadhaar Card",
      "Age proof (10th certificate / birth certificate)",
      "Address proof",
      "Passport-size photographs",
      "Medical Form 1 / 1A",
    ],
    steps: [
      "Apply on parivahan.gov.in",
      "Take learner's licence test (online from home)",
      "After 30 days, book driving test at RTO",
      "Pass test → DL issued and dispatched",
    ],
    rejectionReasons: ["Failed driving test", "Vision below required standard"],
    website: "https://parivahan.gov.in",
    minAge: 18,
    faqs: [
      { q: "Is DL valid across India?", a: "Yes, DL issued by any RTO is valid across all states." },
    ],
  },
  {
    id: "e-shram",
    name: "e-Shram Card",
    short: "National database card for unorganised workers — gateway to social security.",
    category: ["Worker"],
    ministry: "Ministry of Labour & Employment",
    benefits: [
      "₹2,00,000 accidental insurance cover (PMSBY)",
      "Priority access to future welfare schemes",
      "Universal Account Number (UAN) for workers",
    ],
    eligibility: [
      "Age 16–59",
      "Unorganised worker not covered by EPFO/ESIC",
      "Indian citizen",
    ],
    documents: [
      "Aadhaar Card",
      "Mobile linked with Aadhaar",
      "Bank account",
    ],
    steps: [
      "Visit eshram.gov.in → Register on eShram",
      "Enter Aadhaar-linked mobile, verify OTP",
      "Fill occupation, skills, bank details",
      "Download e-Shram card instantly",
    ],
    rejectionReasons: ["Already EPFO/ESIC member", "Aadhaar not linked with mobile"],
    website: "https://eshram.gov.in",
    minAge: 16,
    maxAge: 59,
    faqs: [
      { q: "Is the card free?", a: "Yes, registration is completely free." },
    ],
  },
  {
    id: "domicile-certificate",
    name: "Domicile / Residence Certificate",
    short: "State-issued proof of permanent residence — required for education quotas, government jobs, welfare schemes and local benefits.",
    category: ["Student", "Worker", "Other", "Business Owner", "Senior Citizen", "Woman"],
    ministry: "State Revenue Department",
    benefits: [
      "Proof of residence for education admissions & scholarships",
      "Required for state government job reservations",
      "Essential for state welfare schemes and local subsidies",
      "Valid address proof for Aadhaar, bank KYC and passport",
    ],
    eligibility: [
      "Permanent resident of the issuing state (minimum residence period varies by state)",
      "Indian citizen",
    ],
    documents: [
      "Aadhaar Card",
      "Ration card / Voter ID / Passport (as address proof)",
      "Birth certificate / School leaving certificate",
      "Affidavit of residence (state-specific format)",
      "Passport-size photographs",
      "Parent's domicile certificate (for minors, if applicable)",
    ],
    steps: [
      "Visit your state's e-District / Seva Sindhu portal (or apply via CSC)",
      "Select 'Domicile / Residence Certificate' service",
      "Fill the application with personal and address details",
      "Upload required documents and pay the nominal fee",
      "Track application status with reference ID",
      "Download digitally signed certificate once approved (7–30 days)",
    ],
    rejectionReasons: [
      "Insufficient proof of permanent residence",
      "Applicant not meeting minimum residence period",
      "Name or address mismatch across documents",
      "Previous domicile from another state not surrendered",
    ],
    website: "https://services.india.gov.in",
    faqs: [
      { q: "Is the process different in every state?", a: "Yes. Each state has its own portal, fee, residence requirement (usually 5–15 years), and document list. Karnataka uses Nadakacheri, Maharashtra uses Aaple Sarkar, and Tamil Nadu uses e-Sevai centres." },
      { q: "How long is a domicile certificate valid?", a: "Most states issue it with lifetime validity, but some require renewal every 5–7 years. Check your state's specific rule." },
      { q: "Can I apply from another state?", a: "No. You must apply in the state where you have permanent residence and can prove continuous stay." },
    ],
  },
];

export const POPULAR_SERVICES = [
  { id: "national-scholarship", title: "Scholarships", emoji: "🎓" },
  { id: "pm-kisan", title: "PM-KISAN", emoji: "🌾" },
  { id: "aadhaar-update", title: "Aadhaar Update", emoji: "🆔" },
  { id: "pan-card", title: "PAN Card", emoji: "💳" },
  { id: "passport", title: "Passport", emoji: "📘" },
  { id: "income-certificate", title: "Income Certificate", emoji: "📄" },
  { id: "caste-certificate", title: "Caste Certificate", emoji: "📜" },
  { id: "driving-license", title: "Driving Licence", emoji: "🪪" },
  { id: "ayushman-bharat", title: "Ayushman Bharat", emoji: "🏥" },
  { id: "e-shram", title: "e-Shram", emoji: "👷" },
  { id: "domicile-certificate", title: "Domicile Certificate", emoji: "🏠" },
];

export const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Delhi","Jammu & Kashmir","Ladakh","Puducherry","Chandigarh","Andaman & Nicobar","Dadra & Nagar Haveli","Lakshadweep",
];
