import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface PaymentRecord {
    id: string;
    status: PaymentStatus;
    paymentDate: Time;
    unitNumber: string;
    amount: bigint;
}
export interface MaintenanceRecord {
    id: string;
    status: MaintenanceStatus;
    month: bigint;
    paymentMethod: PaymentMethod;
    upiReference?: string;
    year: bigint;
    amountPaid: bigint;
    memberName: string;
    paymentDate?: Time;
    unitNumber: string;
    amountDue: bigint;
}
export interface Complaint {
    id: string;
    status: ComplaintStatus;
    title: string;
    description: string;
    timestamp: Time;
    unitNumber: string;
}
export interface Notice {
    id: string;
    title: string;
    body: string;
    postedDate: Time;
}
export interface Member {
    contactInfo: string;
    name: string;
    isActive: boolean;
    unitNumber: string;
}
export interface UserProfile {
    contactInfo?: string;
    name: string;
    unitNumber?: string;
}
export enum ComplaintStatus {
    resolved = "resolved",
    open = "open",
    inProgress = "inProgress"
}
export enum MaintenanceStatus {
    pending = "pending",
    paid = "paid"
}
export enum PaymentMethod {
    upi = "upi",
    other = "other",
    cash = "cash"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComplaint(id: string, title: string, description: string, unitNumber: string): Promise<void>;
    addMaintenanceRecord(id: string, unitNumber: string, memberName: string, month: bigint, year: bigint, amountDue: bigint, paymentMethod: PaymentMethod, upiReference: string | null): Promise<void>;
    addMember(id: string, name: string, unitNumber: string, contactInfo: string): Promise<void>;
    addNotice(id: string, title: string, body: string): Promise<void>;
    addPaymentRecord(id: string, unitNumber: string, amount: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllComplaints(): Promise<Array<Complaint>>;
    getAllMaintenanceRecords(): Promise<Array<MaintenanceRecord>>;
    getAllMembers(): Promise<Array<Member>>;
    getAllNotices(): Promise<Array<Notice>>;
    getAllPayments(): Promise<Array<PaymentRecord>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getComplaint(id: string): Promise<Complaint>;
    getMaintenanceByMonthYear(month: bigint, year: bigint): Promise<Array<MaintenanceRecord>>;
    getMaintenanceByStatus(status: MaintenanceStatus): Promise<Array<MaintenanceRecord>>;
    getMaintenanceByUnit(unitNumber: string): Promise<Array<MaintenanceRecord>>;
    getMaintenanceRecord(id: string): Promise<MaintenanceRecord>;
    getMember(id: string): Promise<Member>;
    getUnitPayments(unit: string): Promise<Array<PaymentRecord>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    markMaintenanceAsPaid(id: string, amountPaid: bigint): Promise<void>;
    markPaymentAsPaid(id: string): Promise<void>;
    removeComplaint(id: string): Promise<void>;
    removeMaintenanceRecord(id: string): Promise<void>;
    removeMember(id: string): Promise<void>;
    removeNotice(id: string): Promise<void>;
    removePaymentRecord(id: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateComplaintStatus(id: string, status: ComplaintStatus): Promise<void>;
    updateMaintenanceRecord(id: string, unitNumber: string, memberName: string, month: bigint, year: bigint, amountDue: bigint, paymentMethod: PaymentMethod, upiReference: string | null): Promise<void>;
    updateMember(id: string, name: string, unitNumber: string, contactInfo: string, isActive: boolean): Promise<void>;
}
