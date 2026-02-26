import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Member, Complaint, Notice, PaymentRecord, ComplaintStatus, MaintenanceRecord, MaintenanceStatus, PaymentMethod } from '../backend';

// ─── Members ────────────────────────────────────────────────────────────────

export function useGetAllMembers() {
  const { actor, isFetching } = useActor();
  return useQuery<Member[]>({
    queryKey: ['members'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMembers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddMember() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; name: string; unitNumber: string; contactInfo: string }) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.addMember(params.id, params.name, params.unitNumber, params.contactInfo);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });
}

export function useUpdateMember() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; name: string; unitNumber: string; contactInfo: string; isActive: boolean }) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.updateMember(params.id, params.name, params.unitNumber, params.contactInfo, params.isActive);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });
}

export function useRemoveMember() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.removeMember(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });
}

// ─── Complaints ──────────────────────────────────────────────────────────────

export function useGetAllComplaints() {
  const { actor, isFetching } = useActor();
  return useQuery<Complaint[]>({
    queryKey: ['complaints'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllComplaints();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddComplaint() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; title: string; description: string; unitNumber: string }) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.addComplaint(params.id, params.title, params.description, params.unitNumber);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
    },
  });
}

export function useUpdateComplaintStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; status: ComplaintStatus }) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.updateComplaintStatus(params.id, params.status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
    },
  });
}

export function useRemoveComplaint() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.removeComplaint(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
    },
  });
}

// ─── Notices ─────────────────────────────────────────────────────────────────

export function useGetAllNotices() {
  const { actor, isFetching } = useActor();
  return useQuery<Notice[]>({
    queryKey: ['notices'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllNotices();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddNotice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; title: string; body: string }) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.addNotice(params.id, params.title, params.body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
    },
  });
}

export function useRemoveNotice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.removeNotice(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
    },
  });
}

// ─── Payments ─────────────────────────────────────────────────────────────────

export function useGetAllPayments() {
  const { actor, isFetching } = useActor();
  return useQuery<PaymentRecord[]>({
    queryKey: ['payments'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPayments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddPaymentRecord() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; unitNumber: string; amount: bigint }) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.addPaymentRecord(params.id, params.unitNumber, params.amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
    },
  });
}

export function useMarkPaymentAsPaid() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.markPaymentAsPaid(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
    },
  });
}

export function useRemovePaymentRecord() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.removePaymentRecord(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
    },
  });
}

// ─── Maintenance ──────────────────────────────────────────────────────────────

export function useGetAllMaintenanceRecords() {
  const { actor, isFetching } = useActor();
  return useQuery<MaintenanceRecord[]>({
    queryKey: ['maintenanceRecords'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMaintenanceRecords();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMaintenanceByMonthYear(month: number | null, year: number | null) {
  const { actor, isFetching } = useActor();
  return useQuery<MaintenanceRecord[]>({
    queryKey: ['maintenanceRecords', 'byMonthYear', month, year],
    queryFn: async () => {
      if (!actor || month === null || year === null) return [];
      return actor.getMaintenanceByMonthYear(BigInt(month), BigInt(year));
    },
    enabled: !!actor && !isFetching && month !== null && year !== null,
  });
}

export function useGetMaintenanceByUnit(unitNumber: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery<MaintenanceRecord[]>({
    queryKey: ['maintenanceRecords', 'byUnit', unitNumber],
    queryFn: async () => {
      if (!actor || !unitNumber) return [];
      return actor.getMaintenanceByUnit(unitNumber);
    },
    enabled: !!actor && !isFetching && !!unitNumber,
  });
}

export function useGetMaintenanceByStatus(status: MaintenanceStatus | null) {
  const { actor, isFetching } = useActor();
  return useQuery<MaintenanceRecord[]>({
    queryKey: ['maintenanceRecords', 'byStatus', status],
    queryFn: async () => {
      if (!actor || status === null) return [];
      return actor.getMaintenanceByStatus(status);
    },
    enabled: !!actor && !isFetching && status !== null,
  });
}

export function useAddMaintenanceRecord() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: string;
      unitNumber: string;
      memberName: string;
      month: bigint;
      year: bigint;
      amountDue: bigint;
      paymentMethod: PaymentMethod;
      upiReference: string | null;
    }) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.addMaintenanceRecord(
        params.id,
        params.unitNumber,
        params.memberName,
        params.month,
        params.year,
        params.amountDue,
        params.paymentMethod,
        params.upiReference
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenanceRecords'] });
    },
  });
}

export function useUpdateMaintenanceRecord() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: string;
      unitNumber: string;
      memberName: string;
      month: bigint;
      year: bigint;
      amountDue: bigint;
      paymentMethod: PaymentMethod;
      upiReference: string | null;
    }) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.updateMaintenanceRecord(
        params.id,
        params.unitNumber,
        params.memberName,
        params.month,
        params.year,
        params.amountDue,
        params.paymentMethod,
        params.upiReference
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenanceRecords'] });
    },
  });
}

export function useMarkMaintenanceAsPaid() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; amountPaid: bigint }) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.markMaintenanceAsPaid(params.id, params.amountPaid);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenanceRecords'] });
    },
  });
}

export function useRemoveMaintenanceRecord() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.removeMaintenanceRecord(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenanceRecords'] });
    },
  });
}
