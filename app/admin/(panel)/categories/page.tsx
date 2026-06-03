import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { CornerDownRight, FolderTree, Pencil, Plus } from 'lucide-react';
import { getCategoryTree } from '@/lib/data/categories';
import { PageHeader } from '@/components/layout/page-header';
import { buttonClasses } from '@/components/ui/button';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { EmptyState } from '@/components/ui/empty-state';
import { DeleteCategoryButton } from '@/components/categories/delete-category-button';
import { MoveCategoryButtons } from '@/components/categories/move-category-buttons';

export const metadata: Metadata = { title: 'Categories · Admin' };
export const dynamic = 'force-dynamic';

export default async function CategoriesPage() {
  const categories = await getCategoryTree();

  // Sibling order (for enabling/disabling move buttons).
  const siblings = new Map<string | null, string[]>();
  for (const c of categories) {
    const arr = siblings.get(c.parentId) ?? [];
    arr.push(c.id);
    siblings.set(c.parentId, arr);
  }
  const isFirst = (c: (typeof categories)[number]) =>
    siblings.get(c.parentId)?.[0] === c.id;
  const isLast = (c: (typeof categories)[number]) => {
    const arr = siblings.get(c.parentId) ?? [];
    return arr[arr.length - 1] === c.id;
  };

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Organize products into a category hierarchy."
        action={
          <Link href="/admin/categories/new" className={buttonClasses('primary')}>
            <Plus className="h-4 w-4" />
            New category
          </Link>
        }
      />

      {categories.length === 0 ? (
        <EmptyState
          icon={<FolderTree className="h-8 w-8" />}
          title="No categories yet"
          description="Create your first category to organize your catalog."
          action={
            <Link href="/admin/categories/new" className={buttonClasses('primary', 'sm')}>
              New category
            </Link>
          }
        />
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Category</TH>
              <TH>Products</TH>
              <TH className="text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {categories.map((c) => (
              <TR key={c.id}>
                <TD>
                  <div
                    className="flex items-center gap-3"
                    style={{ paddingLeft: `${c.depth * 24}px` }}
                  >
                    {c.depth > 0 && (
                      <CornerDownRight className="h-4 w-4 shrink-0 text-muted" />
                    )}
                    <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded border border-border bg-surface-muted">
                      {c.imageUrl ? (
                        <Image
                          src={c.imageUrl}
                          alt=""
                          fill
                          sizes="36px"
                          className="object-contain p-0.5"
                        />
                      ) : (
                        <FolderTree className="absolute inset-0 m-auto h-4 w-4 text-muted" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">{c.name}</p>
                      <p className="truncate text-xs text-muted">/{c.slug}</p>
                    </div>
                  </div>
                </TD>
                <TD className="text-muted">{c.productCount}</TD>
                <TD>
                  <div className="flex items-center justify-end gap-1">
                    <MoveCategoryButtons
                      id={c.id}
                      isFirst={isFirst(c)}
                      isLast={isLast(c)}
                    />
                    <Link
                      href={`/admin/categories/${c.id}/edit`}
                      className="rounded p-1.5 text-muted hover:bg-surface-muted hover:text-foreground"
                      aria-label={`Edit ${c.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <DeleteCategoryButton
                      id={c.id}
                      name={c.name}
                      childCount={c.childCount}
                    />
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  );
}
