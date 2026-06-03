import type { Metadata } from 'next';
import { requireRole } from '@/lib/auth/rbac';
import { getSettings } from '@/lib/data/settings';
import { SettingsForm } from '@/components/admin/settings-form';

export const metadata: Metadata = { title: 'Settings · Admin' };

export default async function SettingsPage() {
  await requireRole('ADMIN');
  const settings = await getSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-muted">
          Store name, display currency, and where order &amp; contact
          notifications are sent.
        </p>
      </div>
      <SettingsForm defaultValues={settings} />
    </div>
  );
}
