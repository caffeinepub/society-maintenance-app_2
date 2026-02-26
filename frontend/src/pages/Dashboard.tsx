import { Users, MessageSquareWarning, Bell, CreditCard } from 'lucide-react';
import StatCard from '@/components/StatCard';
import { useGetAllMembers, useGetAllComplaints, useGetAllNotices, useGetAllPayments } from '@/hooks/useQueries';
import { Skeleton } from '@/components/ui/skeleton';
import { ComplaintStatus } from '../backend';
import { formatDate } from '@/lib/utils';

function StatCardSkeleton() {
  return (
    <div className="bg-card rounded-xl shadow-card border border-border p-5 flex items-start gap-4">
      <Skeleton className="w-12 h-12 rounded-xl" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-16" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: members, isLoading: loadingMembers } = useGetAllMembers();
  const { data: complaints, isLoading: loadingComplaints } = useGetAllComplaints();
  const { data: notices, isLoading: loadingNotices } = useGetAllNotices();
  const { data: payments, isLoading: loadingPayments } = useGetAllPayments();

  const totalMembers = members?.length ?? 0;
  const activeMembers = members?.filter((m) => m.isActive).length ?? 0;
  const openComplaints = complaints?.filter((c) => c.status === ComplaintStatus.open).length ?? 0;
  const pendingPayments = payments?.filter((p) => p.status === 'pending').length ?? 0;

  const sortedNotices = [...(notices ?? [])].sort((a, b) => Number(b.postedDate - a.postedDate));
  const recentNotices = sortedNotices.slice(0, 5);

  const sortedComplaints = [...(complaints ?? [])].sort((a, b) => Number(b.timestamp - a.timestamp));
  const recentComplaints = sortedComplaints.slice(0, 5);

  const isLoading = loadingMembers || loadingComplaints || loadingNotices || loadingPayments;

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome to your society management portal</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {isLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              title="Total Members"
              value={totalMembers}
              icon={Users}
              description={`${activeMembers} active`}
              accentClass="text-blue-600"
              iconBgClass="bg-blue-50"
            />
            <StatCard
              title="Open Complaints"
              value={openComplaints}
              icon={MessageSquareWarning}
              description="Awaiting resolution"
              accentClass="text-orange-600"
              iconBgClass="bg-orange-50"
            />
            <StatCard
              title="Notices Posted"
              value={notices?.length ?? 0}
              icon={Bell}
              description="Total announcements"
              accentClass="text-primary"
              iconBgClass="bg-primary/10"
            />
            <StatCard
              title="Pending Payments"
              value={pendingPayments}
              icon={CreditCard}
              description="Awaiting collection"
              accentClass="text-red-600"
              iconBgClass="bg-red-50"
            />
          </>
        )}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Notices */}
        <div className="bg-card rounded-xl shadow-card border border-border p-5">
          <h2 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary" />
            Recent Notices
          </h2>
          {loadingNotices ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-1.5">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              ))}
            </div>
          ) : recentNotices.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No notices posted yet</p>
          ) : (
            <div className="space-y-3">
              {recentNotices.map((notice) => (
                <div key={notice.id} className="border-b border-border last:border-0 pb-3 last:pb-0">
                  <p className="text-sm font-medium text-foreground line-clamp-1">{notice.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{formatDate(notice.postedDate)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Complaints */}
        <div className="bg-card rounded-xl shadow-card border border-border p-5">
          <h2 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <MessageSquareWarning className="w-4 h-4 text-orange-500" />
            Recent Complaints
          </h2>
          {loadingComplaints ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-1.5">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : recentComplaints.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No complaints submitted yet</p>
          ) : (
            <div className="space-y-3">
              {recentComplaints.map((complaint) => (
                <div key={complaint.id} className="border-b border-border last:border-0 pb-3 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-foreground line-clamp-1">{complaint.title}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${
                      complaint.status === ComplaintStatus.open
                        ? 'bg-orange-100 text-orange-700'
                        : complaint.status === ComplaintStatus.inProgress
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {complaint.status === ComplaintStatus.open ? 'Open' :
                       complaint.status === ComplaintStatus.inProgress ? 'In Progress' : 'Resolved'}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">Unit {complaint.unitNumber} · {formatDate(complaint.timestamp)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
