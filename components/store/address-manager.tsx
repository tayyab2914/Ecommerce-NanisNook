'use client';

import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import { MapPin, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import {
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from '@/app/(store)/account/(protected)/addresses/actions';
import {
  type AddressFormState,
  type AddressFormValues,
  EMPTY_ADDRESS_VALUES,
} from '@/lib/validation/address';
import { Button } from '@/components/ui/button';
import { Input, Select, Checkbox } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { useToast } from '@/components/ui/toast';

export interface AddressView {
  id: string;
  type: 'SHIPPING' | 'BILLING';
  line1: string;
  line2: string | null;
  city: string;
  state: string | null;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

const initialState: AddressFormState = {};
const typeLabel: Record<AddressView['type'], string> = {
  SHIPPING: 'Shipping',
  BILLING: 'Billing',
};

interface EditingState {
  id: string | null; // null = adding a new address
  values: AddressFormValues;
}

export function AddressManager({ addresses }: { addresses: AddressView[] }) {
  const { toast } = useToast();
  const [editing, setEditing] = useState<EditingState | null>(null);
  const [toDelete, setToDelete] = useState<AddressView | null>(null);
  const [rowPending, startRowTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  function openAdd() {
    setEditing({ id: null, values: { ...EMPTY_ADDRESS_VALUES } });
  }

  function openEdit(a: AddressView) {
    setEditing({
      id: a.id,
      values: {
        type: a.type,
        line1: a.line1,
        line2: a.line2 ?? '',
        city: a.city,
        state: a.state ?? '',
        postalCode: a.postalCode,
        country: a.country,
        isDefault: a.isDefault,
      },
    });
  }

  function handleMakeDefault(a: AddressView) {
    setBusyId(a.id);
    startRowTransition(() => {
      setDefaultAddress(a.id)
        .then((res) => {
          if (res?.error) toast(res.error, 'error');
          else toast('Default address updated.', 'success');
        })
        .catch(() => toast('Something went wrong.', 'error'))
        .finally(() => setBusyId(null));
    });
  }

  function confirmDelete() {
    if (!toDelete) return;
    const id = toDelete.id;
    setBusyId(id);
    startRowTransition(() => {
      deleteAddress(id)
        .then((res) => {
          if (res?.error) toast(res.error, 'error');
          else toast('Address deleted.', 'success');
        })
        .catch(() => toast('Something went wrong.', 'error'))
        .finally(() => {
          setBusyId(null);
          setToDelete(null);
        });
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button variant="primary" size="sm" onClick={openAdd}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add address
        </Button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-8 w-8" />}
          title="No saved addresses"
          description="Add an address to speed up checkout."
          action={
            <Button variant="primary" size="sm" onClick={openAdd}>
              <Plus className="mr-1.5 h-4 w-4" />
              Add address
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <Card key={a.id}>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="neutral">{typeLabel[a.type]}</Badge>
                  {a.isDefault && <Badge tone="primary">Default</Badge>}
                </div>
                <address className="text-sm not-italic text-foreground">
                  <div>{a.line1}</div>
                  {a.line2 && <div>{a.line2}</div>}
                  <div className="text-muted">
                    {[a.city, a.state, a.postalCode].filter(Boolean).join(', ')}
                  </div>
                  <div className="text-muted">{a.country}</div>
                </address>
                <div className="flex flex-wrap gap-2 pt-1">
                  {!a.isDefault && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleMakeDefault(a)}
                      loading={rowPending && busyId === a.id}
                    >
                      <Star className="mr-1.5 h-4 w-4" />
                      Make default
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(a)}
                    disabled={rowPending && busyId === a.id}
                  >
                    <Pencil className="mr-1.5 h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setToDelete(a)}
                    disabled={rowPending && busyId === a.id}
                  >
                    <Trash2 className="mr-1.5 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {editing && (
        <AddressFormModal
          key={editing.id ?? 'new'}
          editing={editing}
          onClose={() => setEditing(null)}
          onSaved={(msg) => {
            toast(msg, 'success');
            setEditing(null);
          }}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete address"
        description="This address will be permanently removed."
        confirmLabel="Delete"
        loading={rowPending && busyId === toDelete?.id}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

interface AddressFormModalProps {
  editing: EditingState;
  onClose: () => void;
  onSaved: (message: string) => void;
}

function AddressFormModal({ editing, onClose, onSaved }: AddressFormModalProps) {
  const isEdit = editing.id !== null;
  const action = isEdit
    ? updateAddress.bind(null, editing.id as string)
    : addAddress;
  const [state, formAction, pending] = useActionState(action, initialState);
  const v = editing.values;
  const fe = state.fieldErrors ?? {};

  // Detect a successful submission: action resolved with no error/fieldErrors.
  const submittedRef = useRef(false);
  useEffect(() => {
    if (!submittedRef.current) return;
    if (pending) return;
    if (!state.error && !state.fieldErrors) {
      submittedRef.current = false;
      onSaved(isEdit ? 'Address updated.' : 'Address added.');
    } else {
      submittedRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, pending]);

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? 'Edit address' : 'Add address'}
      className="max-w-lg"
    >
      <form
        action={(fd) => {
          submittedRef.current = true;
          formAction(fd);
        }}
        className="space-y-4"
      >
        {state.error && (
          <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
            {state.error}
          </p>
        )}

        <FormField label="Type" htmlFor="type" required error={fe.type}>
          <Select id="type" name="type" defaultValue={v.type}>
            <option value="SHIPPING">Shipping</option>
            <option value="BILLING">Billing</option>
          </Select>
        </FormField>

        <FormField label="Address" htmlFor="line1" required error={fe.line1}>
          <Input id="line1" name="line1" defaultValue={v.line1} required />
        </FormField>

        <FormField
          label="Apartment, suite, etc."
          htmlFor="line2"
          error={fe.line2}
        >
          <Input id="line2" name="line2" defaultValue={v.line2} />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="City" htmlFor="city" required error={fe.city}>
            <Input id="city" name="city" defaultValue={v.city} required />
          </FormField>
          <FormField label="State / Province" htmlFor="state" error={fe.state}>
            <Input id="state" name="state" defaultValue={v.state} />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Postal code"
            htmlFor="postalCode"
            required
            error={fe.postalCode}
          >
            <Input
              id="postalCode"
              name="postalCode"
              defaultValue={v.postalCode}
              required
            />
          </FormField>
          <FormField
            label="Country"
            htmlFor="country"
            required
            error={fe.country}
          >
            <Input
              id="country"
              name="country"
              defaultValue={v.country}
              required
            />
          </FormField>
        </div>

        <label className="flex items-center gap-2 text-sm text-foreground">
          <Checkbox name="isDefault" defaultChecked={v.isDefault} />
          Set as default for this type
        </label>

        <div className="flex justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={pending}>
            {isEdit ? 'Save changes' : 'Add address'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
