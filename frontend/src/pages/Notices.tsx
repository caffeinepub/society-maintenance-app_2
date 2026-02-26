import { useState } from 'react';
import { Plus, Trash2, Bell, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import NoticeForm from '@/components/NoticeForm';
import { useGetAllNotices, useAddNotice, useRemoveNotice } from '@/hooks/useQueries';
import { generateId, formatDateTime } from '@/lib/utils';
import { toast } from 'sonner';

export default function Notices() {
  const { data: notices, isLoading } = useGetAllNotices();
  const addNotice = useAddNotice();
  const removeNotice = useRemoveNotice();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const sortedNotices = [...(notices ?? [])].sort((a, b) => Number(b.postedDate - a.postedDate));

  const handleAdd = async (data: { title: string; body: string }) => {
    const id = generateId();
    try {
      await addNotice.mutateAsync({ id, ...data });
      setDialogOpen(false);
      toast.success('Notice posted successfully');
    } catch (err) {
      toast.error('Failed to post notice');
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await removeNotice.mutateAsync(id);
      toast.success('Notice removed');
    } catch (err) {
      toast.error('Failed to remove notice');
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
            <Bell className="w-6 h-6 text-primary" />
            Notices
          </h1>
          <p className="text-muted-foreground mt-1">Society announcements and updates</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Post Notice
        </Button>
      </div>

      {/* Notices List */}
      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-card rounded-xl shadow-card border border-border p-5 space-y-2">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-3 w-1/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ))
        ) : sortedNotices.length === 0 ? (
          <div className="bg-card rounded-xl shadow-card border border-border p-12 text-center">
            <Bell className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground">No notices posted yet.</p>
            <p className="text-sm text-muted-foreground/70 mt-1">Click "Post Notice" to create the first announcement.</p>
          </div>
        ) : (
          sortedNotices.map((notice, index) => {
            const isExpanded = expandedId === notice.id;
            const isNew = index === 0;
            return (
              <div
                key={notice.id}
                className="bg-card rounded-xl shadow-card border border-border overflow-hidden hover:shadow-card-hover transition-shadow duration-200"
              >
                <div
                  className="p-5 cursor-pointer"
                  onClick={() => toggleExpand(notice.id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {isNew && (
                          <span className="text-xs bg-primary/10 text-primary font-semibold px-2 py-0.5 rounded-full">
                            Latest
                          </span>
                        )}
                        <h3 className="font-display font-semibold text-foreground">{notice.title}</h3>
                      </div>
                      <p className="text-xs text-muted-foreground">{formatDateTime(notice.postedDate)}</p>
                      {!isExpanded && (
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                          {notice.body}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleExpand(notice.id);
                        }}
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        )}
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove Notice</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to remove this notice? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleRemove(notice.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Remove
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
                {isExpanded && (
                  <div className="px-5 pb-5 border-t border-border pt-4">
                    <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{notice.body}</p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Post New Notice</DialogTitle>
          </DialogHeader>
          <NoticeForm
            onSubmit={handleAdd}
            onCancel={() => setDialogOpen(false)}
            isLoading={addNotice.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
