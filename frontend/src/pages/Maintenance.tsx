import { useState, useMemo } from 'react';
import {
  Wrench,
  Plus,
  Trash2,
  CheckCircle,
  Clock,
  Filter,
  X,
  Users,
  List,
  Smartphone,
  Banknote,
  MoreHorizontal,
  Loader2,
  Printer,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import MaintenanceForm from '@/components/MaintenanceForm';
import ReceiptModal from '@/components/ReceiptModal';
import {
  useGetAllMaintenanceRecords,
  useGetMaintenanceByMonthYear,
  useRemoveMaintenanceRecord,
  useMarkMaintenanceAsPaid,
  useGetAllMembers,
} from '@/hooks/useQueries';
import { MaintenanceStatus, PaymentMethod } from '../backend';
import type { MaintenanceRecord, Member } from '../backend';
import { toast } from 'sonner';

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

function getMonthLabel(month: number) {
  return MONTHS.find((m) => m.value === month)?.label ?? String(month);
}

function getPaymentMethodBadge(method: PaymentMethod) {
  switch (method) {
    case PaymentMethod.upi:
      return (
        <Badge variant="secondary" className="gap-1 text-xs bg-violet-100 text-violet-700 border-violet-200">
          <Smartphone className="w-3 h-3" />
          UPI
        </Badge>
      );
    case PaymentMethod.cash:
      return (
        <Badge variant="secondary" className="gap-1 text-xs bg-green-100 text-green-700 border-green-200">
          <Banknote className="w-3 h-3" />
          Cash
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary" className="gap-1 text-xs">
          <MoreHorizontal className="w-3 h-3" />
          Other
        </Badge>
      );
  }
}

function getStatusBadge(status: MaintenanceStatus) {
  if (status === MaintenanceStatus.paid) {
    return (
      <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100 text-xs">
        <CheckCircle className="w-3 h-3 mr-1" />
        Paid
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="text-orange-600 border-orange-300 bg-orange-50 text-xs">
      <Clock className="w-3 h-3 mr-1" />
      Pending
    </Badge>
  );
}

// ─── Records View ─────────────────────────────────────────────────────────────

interface RecordsViewProps {
  filterMonth: number | null;
  filterYear: number | null;
}

function RecordsView({ filterMonth, filterYear }: RecordsViewProps) {
  const allRecords = useGetAllMaintenanceRecords();
  const filteredRecords = useGetMaintenanceByMonthYear(filterMonth, filterYear);
  const removeRecord = useRemoveMaintenanceRecord();
  const markPaid = useMarkMaintenanceAsPaid();

  const [markingPaidId, setMarkingPaidId] = useState<string | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [receiptRecord, setReceiptRecord] = useState<MaintenanceRecord | null>(null);

  const isFiltered = filterMonth !== null && filterYear !== null;
  const { data: records, isLoading } = isFiltered ? filteredRecords : allRecords;

  const sortedRecords = useMemo(() => {
    return [...(records ?? [])].sort((a, b) => {
      const yearDiff = Number(b.year) - Number(a.year);
      if (yearDiff !== 0) return yearDiff;
      return Number(b.month) - Number(a.month);
    });
  }, [records]);

  const totalCollected = useMemo(
    () =>
      (records ?? [])
        .filter((r) => r.status === MaintenanceStatus.paid)
        .reduce((sum, r) => sum + Number(r.amountPaid), 0),
    [records]
  );

  const totalPending = useMemo(
    () =>
      (records ?? [])
        .filter((r) => r.status === MaintenanceStatus.pending)
        .reduce((sum, r) => sum + Number(r.amountDue), 0),
    [records]
  );

  const handleMarkPaid = async (record: MaintenanceRecord) => {
    setMarkingPaidId(record.id);
    try {
      await markPaid.mutateAsync({ id: record.id, amountPaid: record.amountDue });
      toast.success('Marked as paid');
    } catch {
      toast.error('Failed to mark as paid');
    } finally {
      setMarkingPaidId(null);
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await removeRecord.mutateAsync(id);
      toast.success('Record removed');
    } catch {
      toast.error('Failed to remove record');
    }
  };

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-card rounded-xl shadow-card border border-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Total Collected</p>
            <p className="text-xl font-display font-bold text-green-600">
              ₹{totalCollected.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
        <div className="bg-card rounded-xl shadow-card border border-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Pending Collection</p>
            <p className="text-xl font-display font-bold text-orange-600">
              ₹{totalPending.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>

      {/* Add Button */}
      <div className="flex justify-end">
        <Button onClick={() => setAddDialogOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Maintenance Record
        </Button>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl shadow-card border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Unit</TableHead>
              <TableHead className="font-semibold">Member</TableHead>
              <TableHead className="font-semibold">Period</TableHead>
              <TableHead className="font-semibold">Amount Due</TableHead>
              <TableHead className="font-semibold">Amount Paid</TableHead>
              <TableHead className="font-semibold">Method</TableHead>
              <TableHead className="font-semibold">UPI Ref</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 9 }).map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : sortedRecords.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                  {isFiltered
                    ? 'No records found for the selected period.'
                    : 'No maintenance records yet. Click "Add Maintenance Record" to get started.'}
                </TableCell>
              </TableRow>
            ) : (
              sortedRecords.map((record) => (
                <TableRow key={record.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell>
                    <span className="bg-secondary text-secondary-foreground px-2 py-0.5 rounded text-xs font-mono font-medium">
                      {record.unitNumber}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium text-sm">{record.memberName}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {getMonthLabel(Number(record.month))} {Number(record.year)}
                  </TableCell>
                  <TableCell className="font-semibold text-foreground">
                    ₹{Number(record.amountDue).toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell className="text-sm">
                    {record.status === MaintenanceStatus.paid ? (
                      <span className="font-semibold text-green-600">
                        ₹{Number(record.amountPaid).toLocaleString('en-IN')}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>{getPaymentMethodBadge(record.paymentMethod)}</TableCell>
                  <TableCell className="text-xs text-muted-foreground font-mono">
                    {record.upiReference ?? '—'}
                  </TableCell>
                  <TableCell>{getStatusBadge(record.status)}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      {/* Receipt button — only for paid records */}
                      {record.status === MaintenanceStatus.paid && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs h-7 px-2 text-blue-600 border-blue-300 hover:bg-blue-50"
                          onClick={() => setReceiptRecord(record)}
                          title="View Receipt"
                        >
                          <Printer className="w-3 h-3 mr-1" />
                          Receipt
                        </Button>
                      )}
                      {record.status === MaintenanceStatus.pending && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs h-7 px-2 text-green-600 border-green-300 hover:bg-green-50"
                          onClick={() => handleMarkPaid(record)}
                          disabled={markingPaidId === record.id}
                        >
                          {markingPaidId === record.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <CheckCircle className="w-3 h-3 mr-1" />
                          )}
                          Mark Paid
                        </Button>
                      )}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Record</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete the maintenance record for unit{' '}
                              <strong>{record.unitNumber}</strong> ({getMonthLabel(Number(record.month))}{' '}
                              {Number(record.year)})?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() => handleRemove(record.id)}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Maintenance Record</DialogTitle>
          </DialogHeader>
          <MaintenanceForm
            onSuccess={() => setAddDialogOpen(false)}
            prefillMonth={filterMonth ?? undefined}
            prefillYear={filterYear ?? undefined}
          />
        </DialogContent>
      </Dialog>

      {/* Receipt Modal */}
      {receiptRecord && (
        <ReceiptModal
          record={receiptRecord}
          onClose={() => setReceiptRecord(null)}
        />
      )}
    </div>
  );
}

// ─── Member-wise View ─────────────────────────────────────────────────────────

interface MemberWiseViewProps {
  filterMonth: number;
  filterYear: number;
}

function MemberWiseView({ filterMonth, filterYear }: MemberWiseViewProps) {
  const { data: members, isLoading: membersLoading } = useGetAllMembers();
  const { data: monthRecords, isLoading: recordsLoading } = useGetMaintenanceByMonthYear(filterMonth, filterYear);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [receiptRecord, setReceiptRecord] = useState<MaintenanceRecord | null>(null);

  const isLoading = membersLoading || recordsLoading;

  const memberStatuses = useMemo(() => {
    const recordMap = new Map<string, MaintenanceRecord>();
    (monthRecords ?? []).forEach((r) => recordMap.set(r.unitNumber, r));

    return (members ?? []).map((member) => ({
      member,
      record: recordMap.get(member.unitNumber) ?? null,
      isPaid: recordMap.get(member.unitNumber)?.status === MaintenanceStatus.paid,
    }));
  }, [members, monthRecords]);

  const paidCount = memberStatuses.filter((m) => m.isPaid).length;
  const pendingCount = memberStatuses.filter((m) => !m.isPaid).length;

  const handleMemberClick = (member: Member) => {
    setSelectedMember(member);
    setAddDialogOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-card rounded-xl shadow-card border border-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Members Paid</p>
            <p className="text-xl font-display font-bold text-green-600">{paidCount}</p>
          </div>
        </div>
        <div className="bg-card rounded-xl shadow-card border border-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Members Pending</p>
            <p className="text-xl font-display font-bold text-orange-600">{pendingCount}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl shadow-card border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Unit</TableHead>
              <TableHead className="font-semibold">Member Name</TableHead>
              <TableHead className="font-semibold">Contact</TableHead>
              <TableHead className="font-semibold">Amount Due</TableHead>
              <TableHead className="font-semibold">Payment Method</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : memberStatuses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                  No members found. Add members first to track their maintenance.
                </TableCell>
              </TableRow>
            ) : (
              memberStatuses.map(({ member, record, isPaid }) => (
                <TableRow
                  key={member.unitNumber}
                  className="hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => !isPaid && handleMemberClick(member)}
                >
                  <TableCell>
                    <span className="bg-secondary text-secondary-foreground px-2 py-0.5 rounded text-xs font-mono font-medium">
                      {member.unitNumber}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium text-sm">{member.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{member.contactInfo || '—'}</TableCell>
                  <TableCell className="text-sm font-semibold">
                    {record ? `₹${Number(record.amountDue).toLocaleString('en-IN')}` : '—'}
                  </TableCell>
                  <TableCell>
                    {record ? (
                      getPaymentMethodBadge(record.paymentMethod)
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {record ? (
                      getStatusBadge(record.status)
                    ) : (
                      <Badge variant="outline" className="text-gray-500 border-gray-300 text-xs">
                        No Record
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-2">
                      {/* Receipt button for paid records */}
                      {record && record.status === MaintenanceStatus.paid && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs h-7 px-2 text-blue-600 border-blue-300 hover:bg-blue-50"
                          onClick={() => setReceiptRecord(record)}
                          title="View Receipt"
                        >
                          <Printer className="w-3 h-3 mr-1" />
                          Receipt
                        </Button>
                      )}
                      {(!record || record.status === MaintenanceStatus.pending) && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs h-7 px-2"
                          onClick={() => handleMemberClick(member)}
                        >
                          <Plus className="w-3 h-3 mr-1" />
                          {record ? 'Mark Paid' : 'Add Record'}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add/Mark Paid Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {selectedMember ? `Add Record for ${selectedMember.name}` : 'Add Maintenance Record'}
            </DialogTitle>
          </DialogHeader>
          <MaintenanceForm
            onSuccess={() => {
              setAddDialogOpen(false);
              setSelectedMember(null);
            }}
            prefillMonth={filterMonth}
            prefillYear={filterYear}
            prefillUnitNumber={selectedMember?.unitNumber}
            prefillMemberName={selectedMember?.name}
          />
        </DialogContent>
      </Dialog>

      {/* Receipt Modal */}
      {receiptRecord && (
        <ReceiptModal
          record={receiptRecord}
          onClose={() => setReceiptRecord(null)}
        />
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Maintenance() {
  const currentDate = new Date();
  const [filterMonth, setFilterMonth] = useState<number | null>(null);
  const [filterYear, setFilterYear] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState('records');

  const currentYear = currentDate.getFullYear();

  const isFiltered = filterMonth !== null && filterYear !== null;

  const handleClearFilter = () => {
    setFilterMonth(null);
    setFilterYear(null);
  };

  return (
    <div className="p-6 space-y-6 print:hidden">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Wrench className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Maintenance</h1>
          <p className="text-sm text-muted-foreground">Track monthly maintenance payments</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-card rounded-xl shadow-card border border-border p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Filter className="w-4 h-4" />
            Filter by Period
          </div>
          <div className="flex flex-wrap gap-3 flex-1">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Month</Label>
              <Select
                value={filterMonth !== null ? String(filterMonth) : ''}
                onValueChange={(v) => setFilterMonth(v ? Number(v) : null)}
              >
                <SelectTrigger className="w-36 h-8 text-sm">
                  <SelectValue placeholder="All months" />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map((m) => (
                    <SelectItem key={m.value} value={String(m.value)}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Year</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  className="w-24 h-8 text-sm"
                  placeholder="Year"
                  value={filterYear ?? ''}
                  onChange={(e) => setFilterYear(e.target.value ? Number(e.target.value) : null)}
                  min={2000}
                  max={2100}
                />
              </div>
            </div>
            {isFiltered && (
              <div className="flex items-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearFilter}
                  className="h-8 gap-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear
                </Button>
              </div>
            )}
          </div>
          {isFiltered && (
            <div className="flex items-center gap-2 text-sm">
              <Badge variant="secondary" className="gap-1">
                <Filter className="w-3 h-3" />
                {MONTHS.find((m) => m.value === filterMonth)?.label} {filterYear}
              </Badge>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-xs grid-cols-2">
          <TabsTrigger value="records" className="gap-2">
            <List className="w-4 h-4" />
            Records
          </TabsTrigger>
          <TabsTrigger value="memberwise" className="gap-2" disabled={!isFiltered}>
            <Users className="w-4 h-4" />
            Member-wise
          </TabsTrigger>
        </TabsList>
        {!isFiltered && activeTab === 'memberwise' && (
          <p className="text-xs text-muted-foreground mt-2">
            Select a month and year to view member-wise status.
          </p>
        )}

        <TabsContent value="records" className="mt-4">
          <RecordsView filterMonth={filterMonth} filterYear={filterYear} />
        </TabsContent>

        <TabsContent value="memberwise" className="mt-4">
          {isFiltered ? (
            <MemberWiseView filterMonth={filterMonth} filterYear={filterYear} />
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">Select a month and year above</p>
              <p className="text-sm mt-1">to view member-wise maintenance status.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
