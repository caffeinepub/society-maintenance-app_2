import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAddMaintenanceRecord } from '@/hooks/useQueries';
import { generateId } from '@/lib/utils';
import { PaymentMethod } from '../backend';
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

interface MaintenanceFormProps {
  onSuccess: () => void;
  prefillUnitNumber?: string;
  prefillMemberName?: string;
  prefillMonth?: number;
  prefillYear?: number;
}

export default function MaintenanceForm({
  onSuccess,
  prefillUnitNumber = '',
  prefillMemberName = '',
  prefillMonth,
  prefillYear,
}: MaintenanceFormProps) {
  const addRecord = useAddMaintenanceRecord();
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const [unitNumber, setUnitNumber] = useState(prefillUnitNumber);
  const [memberName, setMemberName] = useState(prefillMemberName);
  const [month, setMonth] = useState<number>(prefillMonth ?? currentMonth);
  const [year, setYear] = useState<number>(prefillYear ?? currentYear);
  const [amountDue, setAmountDue] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.cash);
  const [upiReference, setUpiReference] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setUnitNumber(prefillUnitNumber);
    setMemberName(prefillMemberName);
    if (prefillMonth) setMonth(prefillMonth);
    if (prefillYear) setYear(prefillYear);
  }, [prefillUnitNumber, prefillMemberName, prefillMonth, prefillYear]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!unitNumber.trim()) newErrors.unitNumber = 'Unit number is required';
    if (!memberName.trim()) newErrors.memberName = 'Member name is required';
    if (!amountDue || isNaN(Number(amountDue)) || Number(amountDue) <= 0) {
      newErrors.amountDue = 'Enter a valid amount';
    }
    if (month < 1 || month > 12) newErrors.month = 'Month must be between 1 and 12';
    if (year < 2000 || year > 2100) newErrors.year = 'Enter a valid year';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await addRecord.mutateAsync({
        id: generateId(),
        unitNumber: unitNumber.trim(),
        memberName: memberName.trim(),
        month: BigInt(month),
        year: BigInt(year),
        amountDue: BigInt(Math.round(Number(amountDue))),
        paymentMethod,
        upiReference: paymentMethod === PaymentMethod.upi && upiReference.trim() ? upiReference.trim() : null,
      });
      toast.success('Maintenance record added successfully');
      onSuccess();
    } catch (err) {
      toast.error('Failed to add maintenance record');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="unitNumber">Unit Number *</Label>
          <Input
            id="unitNumber"
            placeholder="e.g. A-101"
            value={unitNumber}
            onChange={(e) => setUnitNumber(e.target.value)}
            disabled={!!prefillUnitNumber}
          />
          {errors.unitNumber && <p className="text-xs text-destructive">{errors.unitNumber}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="memberName">Member Name *</Label>
          <Input
            id="memberName"
            placeholder="Full name"
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            disabled={!!prefillMemberName}
          />
          {errors.memberName && <p className="text-xs text-destructive">{errors.memberName}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="month">Month *</Label>
          <Select
            value={String(month)}
            onValueChange={(v) => setMonth(Number(v))}
            disabled={!!prefillMonth}
          >
            <SelectTrigger id="month">
              <SelectValue placeholder="Select month" />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((m) => (
                <SelectItem key={m.value} value={String(m.value)}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.month && <p className="text-xs text-destructive">{errors.month}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="year">Year *</Label>
          <Input
            id="year"
            type="number"
            placeholder="e.g. 2025"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            min={2000}
            max={2100}
            disabled={!!prefillYear}
          />
          {errors.year && <p className="text-xs text-destructive">{errors.year}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="amountDue">Amount Due (₹) *</Label>
        <Input
          id="amountDue"
          type="number"
          placeholder="e.g. 2500"
          value={amountDue}
          onChange={(e) => setAmountDue(e.target.value)}
          min={1}
        />
        {errors.amountDue && <p className="text-xs text-destructive">{errors.amountDue}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="paymentMethod">Payment Method</Label>
        <Select
          value={paymentMethod}
          onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
        >
          <SelectTrigger id="paymentMethod">
            <SelectValue placeholder="Select payment method" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={PaymentMethod.cash}>Cash</SelectItem>
            <SelectItem value={PaymentMethod.upi}>UPI</SelectItem>
            <SelectItem value={PaymentMethod.other}>Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {paymentMethod === PaymentMethod.upi && (
        <div className="space-y-1.5">
          <Label htmlFor="upiReference">UPI Transaction Reference (optional)</Label>
          <Input
            id="upiReference"
            placeholder="e.g. UPI123456789"
            value={upiReference}
            onChange={(e) => setUpiReference(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">Enter the UPI transaction ID for reference</p>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" disabled={addRecord.isPending} className="gap-2">
          {addRecord.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          Add Record
        </Button>
      </div>
    </form>
  );
}
