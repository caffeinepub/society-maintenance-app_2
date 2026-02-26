import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Loader2 } from 'lucide-react';
import type { Member } from '../backend';

interface MemberFormProps {
  member?: Member & { id: string };
  onSubmit: (data: { name: string; unitNumber: string; contactInfo: string; isActive: boolean }) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function MemberForm({ member, onSubmit, onCancel, isLoading }: MemberFormProps) {
  const [name, setName] = useState(member?.name ?? '');
  const [unitNumber, setUnitNumber] = useState(member?.unitNumber ?? '');
  const [contactInfo, setContactInfo] = useState(member?.contactInfo ?? '');
  const [isActive, setIsActive] = useState(member?.isActive ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Name is required';
    if (!unitNumber.trim()) newErrors.unitNumber = 'Unit number is required';
    if (!contactInfo.trim()) newErrors.contactInfo = 'Contact info is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ name: name.trim(), unitNumber: unitNumber.trim(), contactInfo: contactInfo.trim(), isActive });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="name">Full Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Rajesh Kumar"
          className={errors.name ? 'border-destructive' : ''}
        />
        {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="unit">Unit / Flat Number</Label>
        <Input
          id="unit"
          value={unitNumber}
          onChange={(e) => setUnitNumber(e.target.value)}
          placeholder="e.g. A-101"
          className={errors.unitNumber ? 'border-destructive' : ''}
        />
        {errors.unitNumber && <p className="text-xs text-destructive">{errors.unitNumber}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact">Contact Info</Label>
        <Input
          id="contact"
          value={contactInfo}
          onChange={(e) => setContactInfo(e.target.value)}
          placeholder="e.g. +91 98765 43210 or email"
          className={errors.contactInfo ? 'border-destructive' : ''}
        />
        {errors.contactInfo && <p className="text-xs text-destructive">{errors.contactInfo}</p>}
      </div>

      <div className="flex items-center gap-3">
        <Switch
          id="active"
          checked={isActive}
          onCheckedChange={setIsActive}
        />
        <Label htmlFor="active" className="cursor-pointer">
          {isActive ? 'Active Member' : 'Inactive Member'}
        </Label>
      </div>

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {member ? 'Update Member' : 'Add Member'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
