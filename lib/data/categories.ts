import 'server-only';
import { prisma } from '@/lib/prisma';

export interface CategoryTreeItem {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  imageUrl: string | null;
  position: number;
  productCount: number;
  childCount: number;
  depth: number;
}

/** All categories flattened in tree order, each with a depth for indentation. */
export async function getCategoryTree(): Promise<CategoryTreeItem[]> {
  const categories = await prisma.category.findMany({
    orderBy: [{ position: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { products: true, children: true } } },
  });

  const byParent = new Map<string | null, typeof categories>();
  for (const c of categories) {
    const list = byParent.get(c.parentId) ?? [];
    list.push(c);
    byParent.set(c.parentId, list);
  }

  const result: CategoryTreeItem[] = [];
  const walk = (parentId: string | null, depth: number) => {
    for (const c of byParent.get(parentId) ?? []) {
      result.push({
        id: c.id,
        name: c.name,
        slug: c.slug,
        parentId: c.parentId,
        imageUrl: c.imageUrl,
        position: c.position,
        productCount: c._count.products,
        childCount: c._count.children,
        depth,
      });
      walk(c.id, depth + 1);
    }
  };
  walk(null, 0);
  return result;
}

export function getCategoryById(id: string) {
  return prisma.category.findUnique({ where: { id } });
}

/** Set of all descendant ids of a category (for cycle prevention). */
export async function getCategoryDescendantIds(id: string): Promise<Set<string>> {
  const all = await prisma.category.findMany({
    select: { id: true, parentId: true },
  });
  const childrenOf = new Map<string | null, string[]>();
  for (const c of all) {
    const list = childrenOf.get(c.parentId) ?? [];
    list.push(c.id);
    childrenOf.set(c.parentId, list);
  }
  const out = new Set<string>();
  const stack = [id];
  while (stack.length) {
    const cur = stack.pop() as string;
    for (const child of childrenOf.get(cur) ?? []) {
      if (!out.has(child)) {
        out.add(child);
        stack.push(child);
      }
    }
  }
  return out;
}

export interface CategoryOption {
  id: string;
  label: string;
}

/** Flattened, indented parent options, excluding the category itself + its descendants. */
export async function getCategoryParentOptions(
  excludeId?: string,
): Promise<CategoryOption[]> {
  const tree = await getCategoryTree();
  let excluded = new Set<string>();
  if (excludeId) {
    excluded = await getCategoryDescendantIds(excludeId);
    excluded.add(excludeId);
  }
  return tree
    .filter((c) => !excluded.has(c.id))
    .map((c) => ({ id: c.id, label: `${'— '.repeat(c.depth)}${c.name}` }));
}
