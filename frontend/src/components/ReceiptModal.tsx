import { useRef } from 'react';
import { Printer, X, CheckCircle, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MaintenanceStatus, PaymentMethod } from '../backend';
import type { MaintenanceRecord } from '../backend';
import { formatDate } from '@/lib/utils';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function getMonthLabel(month: number) {
  return MONTHS[month - 1] ?? String(month);
}

function getPaymentMethodLabel(method: PaymentMethod) {
  switch (method) {
    case PaymentMethod.upi: return 'UPI';
    case PaymentMethod.cash: return 'Cash';
    default: return 'Other';
  }
}

interface ReceiptModalProps {
  record: MaintenanceRecord;
  onClose: () => void;
}

export default function ReceiptModal({ record, onClose }: ReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const receiptNumber = `RCP-${record.id.slice(0, 8).toUpperCase()}`;
  const paymentDate = record.paymentDate ? formatDate(record.paymentDate) : '—';

  return (
    <>
      {/* Backdrop - hidden on print */}
      <div
        className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 print:hidden"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal action bar - hidden on print */}
          <div className="flex items-center justify-between px-6 pt-5 pb-3 print:hidden">
            <h2 className="text-base font-semibold text-gray-700">Payment Receipt</h2>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={handlePrint}
                className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Printer className="w-4 h-4" />
                Print
              </Button>
              <Button size="icon" variant="ghost" onClick={onClose} className="h-8 w-8">
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Receipt Content */}
          <div ref={receiptRef} id="receipt-print-area" className="px-6 pb-6 print:p-8">
            {/* Header */}
            <div className="text-center mb-5">
              <div className="flex items-center justify-center mb-2">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-primary" />
                </div>
              </div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">Society Maintenance App</h1>
              <p className="text-xs text-gray-500 mt-0.5">Official Maintenance Receipt</p>
            </div>

            <Separator className="mb-4" />

            {/* Receipt Number & Paid Badge */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Receipt No.</p>
                <p className="text-sm font-mono font-bold text-gray-800">{receiptNumber}</p>
              </div>
              <Badge className="bg-green-100 text-green-700 border border-green-300 hover:bg-green-100 gap-1 px-3 py-1 text-sm font-semibold">
                <CheckCircle className="w-3.5 h-3.5" />
                PAID
              </Badge>
            </div>

            {/* Details Grid */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-3 mb-4">
              <ReceiptRow label="Unit Number" value={record.unitNumber} mono />
              <ReceiptRow label="Member Name" value={record.memberName} />
              <ReceiptRow
                label="Maintenance Period"
                value={`${getMonthLabel(Number(record.month))} ${Number(record.year)}`}
              />
              <ReceiptRow
                label="Amount Due"
                value={`₹${Number(record.amountDue).toLocaleString('en-IN')}`}
              />
              <ReceiptRow
                label="Amount Paid"
                value={`₹${Number(record.amountPaid).toLocaleString('en-IN')}`}
                highlight
              />
              <ReceiptRow
                label="Payment Method"
                value={getPaymentMethodLabel(record.paymentMethod)}
              />
              {record.paymentMethod === PaymentMethod.upi && record.upiReference && (
                <ReceiptRow label="UPI Reference" value={record.upiReference} mono />
              )}
              <ReceiptRow label="Payment Date" value={paymentDate} />
            </div>

            <Separator className="mb-4" />

            {/* Footer */}
            <div className="text-center">
              <p className="text-xs text-gray-400">
                This is a computer-generated receipt and does not require a signature.
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Generated on {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Print-only receipt — rendered outside modal for clean print output */}
      <div className="hidden print:block print-receipt-wrapper">
        <div className="print-receipt">
          <div className="text-center mb-6">
            <div className="flex items-center justify-center mb-3">
              <div className="w-14 h-14 rounded-full border-2 border-gray-300 flex items-center justify-center">
                <Building2 className="w-7 h-7 text-gray-600" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Society Maintenance App</h1>
            <p className="text-sm text-gray-500 mt-1">Official Maintenance Receipt</p>
          </div>

          <hr className="border-gray-300 mb-5" />

          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Receipt No.</p>
              <p className="text-base font-mono font-bold text-gray-800">{receiptNumber}</p>
            </div>
            <div className="border-2 border-green-500 text-green-700 font-bold text-sm px-4 py-1.5 rounded-full">
              ✓ PAID
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-lg p-5 space-y-3 mb-5">
            <PrintRow label="Unit Number" value={record.unitNumber} />
            <PrintRow label="Member Name" value={record.memberName} />
            <PrintRow
              label="Maintenance Period"
              value={`${getMonthLabel(Number(record.month))} ${Number(record.year)}`}
            />
            <PrintRow
              label="Amount Due"
              value={`₹${Number(record.amountDue).toLocaleString('en-IN')}`}
            />
            <PrintRow
              label="Amount Paid"
              value={`₹${Number(record.amountPaid).toLocaleString('en-IN')}`}
            />
            <PrintRow
              label="Payment Method"
              value={getPaymentMethodLabel(record.paymentMethod)}
            />
            {record.paymentMethod === PaymentMethod.upi && record.upiReference && (
              <PrintRow label="UPI Reference" value={record.upiReference} />
            )}
            <PrintRow label="Payment Date" value={paymentDate} />
          </div>

          <hr className="border-gray-300 mb-4" />

          <div className="text-center">
            <p className="text-xs text-gray-400">
              This is a computer-generated receipt and does not require a signature.
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Generated on {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

interface ReceiptRowProps {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
}

function ReceiptRow({ label, value, mono, highlight }: ReceiptRowProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs text-gray-500 font-medium flex-shrink-0">{label}</span>
      <span
        className={`text-sm text-right ${mono ? 'font-mono' : ''} ${
          highlight ? 'font-bold text-green-700 text-base' : 'font-semibold text-gray-800'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function PrintRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-gray-500 font-medium">{label}</span>
      <span className="text-sm font-semibold text-gray-800 text-right">{value}</span>
    </div>
  );
}
