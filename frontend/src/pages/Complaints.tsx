import { useState } from 'react';
import { Plus, Trash2, MessageSquareWarning, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import ComplaintForm from '@/components/ComplaintForm';
import { useGetAllComplaints, useAddComplaint, useUpdateComplaintStatus, useRemoveComplaint } from '@/hooks/useQueries';
import { generateId, formatDate } from '@/lib/utils';
import { ComplaintStatus } from '../backend';
import { toast } from 'sonner';

const statusLabels: Record<ComplaintStatus, string> = {
  [ComplaintStatus.open]: 'Open',
  [ComplaintStatus.inProgress]: 'In Progress',
  [ComplaintStatus.resolved]: 'Resolved',
};

const statusStyles: Record<ComplaintStatus, string> = {
  [ComplaintStatus.open]: 'bg-orange-100 text-orange-700',
  [ComplaintStatus.inProgress]: 'bg-blue-100 text-blue-700',
  [ComplaintStatus.resolved]: 'bg-green-100 text-green-700',
};

export default function Complaints() {
  const { data: complaints, isLoading } = useGetAllComplaints();
  const addComplaint = useAddComplaint();
  const updateStatus = useUpdateComplaintStatus();
  const removeComplaint = useRemoveComplaint();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const sortedComplaints = [...(complaints ?? [])].sort((a, b) => Number(b.timestamp - a.timestamp));

  const handleAdd = async (data: { title: string; description: string; unitNumber: string }) => {
    const id = generateId();
    try {
      await addComplaint.mutateAsync({ id, ...data });
      setDialogOpen(false);
      toast.success('Complaint submitted successfully');
    } catch (err) {
      toast.error('Failed to submit complaint');
    }
  };

  const handleStatusChange = async (id: string, status: ComplaintStatus) => {
    setUpdatingId(id);
    try {
      await updateStatus.mutateAsync({ id, status });
      toast.success('Status updated');
    } catch (err) {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await removeComplaint.mutateAsync(id);
      toast.success('Complaint removed');
    } catch (err) {
      toast.error('Failed to remove complaint');
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
            <MessageSquareWarning className="w-6 h-6 text-orange-500" />
            Complaints
          </h1>
          <p className="text-muted-foreground mt-1">Track and manage maintenance complaints</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          New Complaint
        </Button>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl shadow-card border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Title</TableHead>
              <TableHead className="font-semibold">Unit</TableHead>
              <TableHead className="font-semibold">Date</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : sortedComplaints.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                  No complaints submitted yet. Click "New Complaint" to add one.
                </TableCell>
              </TableRow>
            ) : (
              sortedComplaints.map((complaint) => (
                <TableRow key={complaint.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell>
                    <div>
                      <p className="font-medium text-foreground">{complaint.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{complaint.description}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="bg-secondary text-secondary-foreground px-2 py-0.5 rounded text-xs font-mono font-medium">
                      {complaint.unitNumber}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(complaint.timestamp)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {updatingId === complaint.id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                      ) : null}
                      <Select
                        value={complaint.status}
                        onValueChange={(val) => handleStatusChange(complaint.id, val as ComplaintStatus)}
                        disabled={updatingId === complaint.id}
                      >
                        <SelectTrigger className={`w-36 h-8 text-xs font-medium border-0 ${statusStyles[complaint.status]}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={ComplaintStatus.open}>Open</SelectItem>
                          <SelectItem value={ComplaintStatus.inProgress}>In Progress</SelectItem>
                          <SelectItem value={ComplaintStatus.resolved}>Resolved</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove Complaint</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to remove this complaint? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleRemove(complaint.id)}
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
            <DialogTitle>Submit New Complaint</DialogTitle>
          </DialogHeader>
          <ComplaintForm
            onSubmit={handleAdd}
            onCancel={() => setDialogOpen(false)}
            isLoading={addComplaint.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
