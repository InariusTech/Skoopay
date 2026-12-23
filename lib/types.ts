export type Org = {
  id: string;
  name: string;
  org_type: string;
  institution: string;
  bank_name: string;
  account_name: string;
  account_number: string;
};

export type Levy = {
  id: string;
  org_id: string;
  code: string;
  title: string;
  description: string | null;
  amount_ngn: number;
  deadline: string | null;
  is_active: boolean;
  created_at: string;
};

export type PaymentStatus = "pending" | "confirmed" | "rejected";

export type Payment = {
  id: string;
  reference: string;
  levy_id: string;
  payer_name: string;
  payer_matric: string;
  payer_phone: string | null;
  amount_ngn: number;
  proof_path: string | null;
  transfer_date: string | null;
  sender_bank: string | null;
  status: PaymentStatus;
  reject_reason: string | null;
  created_at: string;
  decided_at: string | null;
};

export type PaymentEvent = {
  id: string;
  action: "submitted" | "confirmed" | "rejected";
  note: string | null;
  actor: string | null;
  created_at: string;
};

export type LevyStat = {
  levy_id: string;
  confirmed_count: number;
  confirmed_sum: number;
  pending_count: number;
};

export type UnpaidRow = { full_name: string; matric: string; phone: string | null };

export const ORG_TYPES: { value: string; label: string }[] = [
  { value: "sug", label: "Student union (SUG)" },
  { value: "faculty", label: "Faculty association" },
  { value: "department", label: "Departmental association" },
  { value: "hostel", label: "Hall or hostel" },
  { value: "club", label: "Club or society" },
  { value: "association", label: "Other association" },
  { value: "other", label: "Other" },
];

export const BANKS = [
  "Access Bank",
  "Fidelity Bank",
  "First Bank",
  "FCMB",
  "GTBank",
  "Kuda",
  "Moniepoint",
  "Opay",
  "PalmPay",
  "Polaris Bank",
  "Stanbic IBTC",
  "Sterling Bank",
  "UBA",
  "Union Bank",
  "Wema Bank",
  "Zenith Bank",
];
