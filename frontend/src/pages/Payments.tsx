import { useState } from 'react';
import { Plus, Trash2, CreditCard, CheckCircle, Clock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import PaymentForm from '@/components/PaymentForm';
import { useGetAllPayments, useAddPaymentRecord, useMarkPaymentAsPaid, useRemovePaymentRecord } from '@/hooks/useQueries';
import { generateId, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export default function Payments() {
  const { data: payments, isLoading } = useGetAllPayments();
  const addPayment = useAddPaymentRecord();
  const markPaid = useMarkPaymentAsPaid();
  const removePayment = useRemovePaymentRecord();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [markingPaidId, setMarkingPaidId] = useState<string | null>(null);

  const sortedPayments = [...(payments ?? [])].sort((a, b) => Number(b.paymentDate - a.paymentDate));

  const totalPaid = payments?.filter((p) => p.status === 'paid').reduce((sum, p) => sum + Number(p.amount), 0) ?? 0;
  const totalPending = payments?.filter((p) => p.status === 'pending').reduce((sum, p) => sum + Number(p.amount), 0) ?? 0;

  const handleAdd = async (data: { unitNumber: string; amount: bigint }) => {
    const id = generateId();
    try {
      await addPayment.mutateAsync({ id, ...data });
      setDialogOpen(false);
      toast.success('Payment record added');
    } catch (err) {
      toast.error('Failed to add payment record');
    }
  };

  const handleMarkPaid = async (id: string) => {
    setMarkingPaidId(id);
    try {
      await markPaid.mutateAsync(id);
      toast.success('Payment marked as paid');
    } catch (err) {
      toast.error('Failed to update payment');
    } finally {
      setMarkingPaidId(null);
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await removePayment.mutateAsync(id);
      toast.success('Payment record removed');
    } catch (err) {
      toast.error('Failed to remove payment record');
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-primary" />
            Payments
          </h1>
          <p className="text-muted-foreground mt-1">Track maintenance fee payments per unit</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Record
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-card rounded-xl shadow-card border border-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Total Collected</p>
            <p className="text-xl font-display font-bold text-green-600">₹{totalPaid.toLocaleString('en-IN')}</p>
          </div>
        </div>
        <div className="bg-card rounded-xl shadow-card border border-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
            <Clock className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Pending Collection</p>
            <p className="text-xl font-display font-bold text-orange-600">₹{totalPending.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl shadow-card border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Unit</TableHead>
              <TableHead className="font-semibold">Amount</TableHead>
              <TableHead className="font-semibold">Date</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : sortedPayments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                  No payment records yet. Click "Add Record" to get started.
                </TableCell>
              </TableRow>
            ) : (
              sortedPayments.map((payment) => (
                <TableRow key={payment.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell>
                    <span className="bg-secondary text-secondary-foreground px-2 py-0.5 rounded text-xs font-mono font-medium">
                      {payment.unitNumber}
                    </span>
                  </TableCell>
                  <TableCell className="font-semibold text-foreground">
                    ₹{Number(payment.amount).toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(payment.paymentDate)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={payment.status === 'paid' ? 'default' : 'secondary'}
                      className={payment.status === 'paid'
                        ? 'bg-green-100 text-green-700 hover:bg-green-100'
                        : 'bg-orange-100 text-orange-700 hover:bg-orange-100'
                      }
                    >
                      {payment.status === 'paid' ? 'Paid' : 'Pending'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      {payment.status === 'pending' && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs gap-1 text-green-700 border-green-200 hover:bg-green-50"
                          onClick={() => handleMarkPaid(payment.id)}
                          disabled={markingPaidId === payment.id}
                        >
                          {markingPaidId === payment.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <CheckCircle className="w-3 h-3" />
                          )}
                          Mark Paid
                        </Button>
                      )}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove Payment Record</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to remove this payment record? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleRemove(payment.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Remove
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
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Payment Record</DialogTitle>
          </DialogHeader>
          <PaymentForm
            onSubmit={handleAdd}
            onCancel={() => setDialogOpen(false)}
            isLoading={addPayment.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
