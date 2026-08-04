import { getListingsTableData } from '@/lib/queries/listings';
import { AdminListingsDataTable } from './admin-listing-columns';
import { SearchBar } from '@/components/search-bar';

export const metadata = {
  title: 'Manage Listings — Admin',
};

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q : '';
  const requestedPage =
    typeof params.page === 'string' ? parseInt(params.page, 10) : 1;
  const page =
    Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const sortBy = typeof params.sort === 'string' ? params.sort : 'createdAt';
  const sortOrder = params.order === 'asc' ? 'asc' : 'desc';

  const limit = 20;
  const offset = (Math.max(1, page) - 1) * limit;

  const { data: listings, total } = await getListingsTableData({
    q,
    status: 'all', // all listings for admin
    sortBy,
    sortOrder,
    limit,
    offset,
  });

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold text-[var(--text-primary)]">
          Manage Listings
        </h1>
        <div className="w-full sm:w-72">
          <SearchBar defaultValue={q} />
        </div>
      </div>

      <AdminListingsDataTable
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        data={listings as any}
        totalItems={total}
        pageSize={limit}
      />
    </div>
  );
}
