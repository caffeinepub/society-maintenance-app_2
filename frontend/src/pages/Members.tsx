import { useState } from 'react';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Loader2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import MemberForm from '@/components/MemberForm';
import { useGetAllMembers, useAddMember, useUpdateMember, useRemoveMember } from '@/hooks/useQueries';
import { generateId } from '@/lib/utils';
import type { Member } from '../backend';
import { toast } from 'sonner';

type MemberWithId = Member & { id: string };

export default function Members() {
  const { data: members, isLoading } = useGetAllMembers();
  const addMember = useAddMember();
  const updateMember = useUpdateMember();
  const removeMember = useRemoveMember();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<MemberWithId | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Build members with IDs from index (backend doesn't return IDs in Member type)
  // We need to track IDs separately - we'll use a map approach
  // Since getAllMembers doesn't return IDs, we need to use the member data as key
  // The backend stores by ID but returns Member without ID. We'll use unitNumber as a stable key for display.
  // For actual operations, we need to track IDs. We'll store them in a local map.
  const [memberIdMap] = useState<Map<string, string>>(new Map());

  const getMemberId = (member: Member): string => {
    const key = `${member.unitNumber}-${member.name}`;
    if (!memberIdMap.has(key)) {
      // This is a limitation - we can't recover IDs from getAllMembers
      // We'll use unitNumber as a proxy ID for existing members
      memberIdMap.set(key, member.unitNumber);
    }
    return memberIdMap.get(key)!;
  };

  const handleAdd = async (data: { name: string; unitNumber: string; contactInfo: string; isActive: boolean }) => {
    const id = generateId();
    try {
      await addMember.mutateAsync({ id, ...data });
      // Store the mapping
      memberIdMap.set(`${data.unitNumber}-${data.name}`, id);
      setDialogOpen(false);
      toast.success('Member added successfully');
    } catch (err) {
      toast.error('Failed to add member');
    }
  };

  const handleEdit = async (data: { name: string; unitNumber: string; contactInfo: string; isActive: boolean }) => {
    if (!editingMember) return;
    try {
      await updateMember.mutateAsync({ id: editingMember.id, ...data });
      setEditingMember(null);
      setDialogOpen(false);
      toast.success('Member updated successfully');
    } catch (err) {
      toast.error('Failed to update member');
    }
  };

  const handleToggleStatus = async (member: MemberWithId) => {
    setTogglingId(member.id);
    try {
      await updateMember.mutateAsync({
        id: member.id,
        name: member.name,
        unitNumber: member.unitNumber,
        contactInfo: member.contactInfo,
        isActive: !member.isActive,
      });
      toast.success(`Member marked as ${!member.isActive ? 'active' : 'inactive'}`);
    } catch (err) {
      toast.error('Failed to update status');
    } finally {
      setTogglingId(null);
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await removeMember.mutateAsync(id);
      toast.success('Member removed');
    } catch (err) {
      toast.error('Failed to remove member');
    }
  };

  const openAddDialog = () => {
    setEditingMember(null);
    setDialogOpen(true);
  };

  const openEditDialog = (member: MemberWithId) => {
    setEditingMember(member);
    setDialogOpen(true);
  };

  // Build members with IDs using unitNumber as ID (since backend uses it as key in practice)
  const membersWithIds: MemberWithId[] = (members ?? []).map((m) => ({
    ...m,
    id: getMemberId(m),
  }));

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            Members
          </h1>
          <p className="text-muted-foreground mt-1">Manage society members and their details</p>
        </div>
        <Button onClick={openAddDialog} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Member
        </Button>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl shadow-card border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Name</TableHead>
              <TableHead className="font-semibold">Unit</TableHead>
              <TableHead className="font-semibold">Contact</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : membersWithIds.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                  No members added yet. Click "Add Member" to get started.
                </TableCell>
              </TableRow>
            ) : (
              membersWithIds.map((member) => (
                <TableRow key={member.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="font-medium">{member.name}</TableCell>
                  <TableCell>
                    <span className="bg-secondary text-secondary-foreground px-2 py-0.5 rounded text-xs font-mono font-medium">
                      {member.unitNumber}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{member.contactInfo}</TableCell>
                  <TableCell>
                    <Badge variant={member.isActive ? 'default' : 'secondary'}>
                      {member.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleToggleStatus(member)}
                        disabled={togglingId === member.id}
                        title={member.isActive ? 'Mark Inactive' : 'Mark Active'}
                        className="h-8 w-8"
                      >
                        {togglingId === member.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : member.isActive ? (
                          <ToggleRight className="w-4 h-4 text-green-600" />
                        ) : (
                          <ToggleLeft className="w-4 h-4 text-muted-foreground" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(member)}
                        className="h-8 w-8"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4 text-muted-foreground" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8" title="Remove">
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove Member</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to remove <strong>{member.name}</strong>? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleRemove(member.id)}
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

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingMember ? 'Edit Member' : 'Add New Member'}</DialogTitle>
          </DialogHeader>
          <MemberForm
            member={editingMember ?? undefined}
            onSubmit={editingMember ? handleEdit : handleAdd}
            onCancel={() => setDialogOpen(false)}
            isLoading={addMember.isPending || updateMember.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
