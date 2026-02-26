import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

interface PaymentFormProps {
  onSubmit: (data: { unitNumber: string; amount: bigint }) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function PaymentForm({ onSubmit, onCancel, isLoading }: PaymentFormProps) {
  const [unitNumber, setUnitNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!unitNumber.trim()) newErrors.unitNumber = 'Unit number is required';
    if (!amount.trim()) newErrors.amount = 'Amount is required';
    else if (isNaN(Number(amount)) || Number(amount) <= 0) newErrors.amount = 'Enter a valid positive amount';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ unitNumber: unitNumber.trim(), amount: BigInt(Math.round(Number(amount))) });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="p-unit">Unit / Flat Number</Label>
        <Input
          id="p-unit"
          value={unitNumber}
          onChange={(e) => setUnitNumber(e.target.value)}
          placeholder="e.g. C-305"
          className={errors.unitNumber ? 'border-destructive' : ''}
        />
        {errors.unitNumber && <p className="text-xs text-destructive">{errors.unitNumber}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="p-amount">Amount (₹)</Label>
        <Input
          id="p-amount"
          type="number"
          min="1"
          step="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="e.g. 2500"
          className={errors.amount ? 'border-destructive' : ''}
        />
        {errors.amount && <p className="text-xs text-destructive">{errors.amount}</p>}
      </div>

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Add Payment Record
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
