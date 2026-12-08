import { useState, useEffect } from 'react'
import { Search, Building2, RotateCcw, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { OrganizationStatus, type OrganizationStatusEnum } from '@/config/enums'
import { useAdminOrganizations } from '../api/useAdmin'
import type { AdminOrganizationItem } from '@/types/admin.types'
import OrgDirectoryCard from '../components/OrgDirectoryCard'
import AdminOrgDetailView from './AdminOrgDetailView'

type FilterStatus = 'ALL' | OrganizationStatusEnum

const PAGE_LIMIT = 10

export default function AdminOrganizationsView() {
  const [selectedOrg, setSelectedOrg] = useState<AdminOrganizationItem | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('ALL')
  const [offset, setOffset] = useState(0)

  // Debounce search input & reset to first page
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim())
      setOffset(0)
    }, 350)
    return () => clearTimeout(timer)
  }, [searchQuery])

  // Fetch organizations from API
  const { data, isLoading, isError, isFetching, refetch } = useAdminOrganizations({
    limit: PAGE_LIMIT,
    offset,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
  })

  const organizations = data?.data ?? []
  const totalCount = data?.total ?? 0
  const currentPage = Math.floor(offset / PAGE_LIMIT) + 1
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_LIMIT))

  // Drill down view
  if (selectedOrg) {
    return <AdminOrgDetailView org={selectedOrg} onBack={() => setSelectedOrg(null)} />
  }

  const handleStatusChange = (nextStatus: FilterStatus) => {
    setStatusFilter(nextStatus)
    setOffset(0)
  }

  const hasActiveFilters = statusFilter !== 'ALL' || Boolean(searchQuery.trim())

  const resetFilters = () => {
    setSearchQuery('')
    setDebouncedSearch('')
    setStatusFilter('ALL')
    setOffset(0)
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              Tenant & Organization Directory
            </h1>
            <Badge variant="secondary" className="text-xs font-bold px-2 py-0.5 rounded-lg">
              {totalCount}
            </Badge>
          </div>
          <p className="text-xs text-slate-500 font-medium pt-0.5">
            Manage organization entities, membership limits, and operational states.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search org name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 text-xs rounded-xl bg-white border-slate-200"
          />
        </div>
      </div>

      {/* Filter Quick Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <Button
          variant={statusFilter === 'ALL' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleStatusChange('ALL')}
          className="rounded-xl text-xs h-8 px-3 font-semibold cursor-pointer"
        >
          All Tenants
        </Button>
        <Button
          variant={statusFilter === OrganizationStatus.ACTIVE ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleStatusChange(OrganizationStatus.ACTIVE)}
          className="rounded-xl text-xs h-8 px-3 font-semibold cursor-pointer"
        >
          Active
        </Button>
        <Button
          variant={statusFilter === OrganizationStatus.ON_HOLD ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleStatusChange(OrganizationStatus.ON_HOLD)}
          className="rounded-xl text-xs h-8 px-3 font-semibold cursor-pointer"
        >
          On Hold
        </Button>
        <Button
          variant={statusFilter === OrganizationStatus.DELETED ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleStatusChange(OrganizationStatus.DELETED)}
          className="rounded-xl text-xs h-8 px-3 font-semibold cursor-pointer"
        >
          Deleted
        </Button>
      </div>

      {/* Loading / Error / Organization List / Empty State */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-3xl border border-slate-200 text-center space-y-2">
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
          <p className="text-xs font-medium text-slate-500">Loading organizations...</p>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-3xl border border-dashed border-rose-200 text-center space-y-3">
          <h3 className="text-sm font-bold text-slate-800">Failed to load organizations</h3>
          <p className="text-xs text-slate-400 max-w-sm">
            Unable to fetch tenant records right now.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="rounded-xl text-xs h-8 px-3 gap-1.5 cursor-pointer font-semibold"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Retry</span>
          </Button>
        </div>
      ) : organizations.length > 0 ? (
        <>
          <div
            className={`grid grid-cols-1 gap-3 transition-opacity ${
              isFetching ? 'opacity-60' : 'opacity-100'
            }`}
          >
            {organizations.map((org) => (
              <OrgDirectoryCard
                key={org.id}
                org={org}
                onInspect={(selected) => setSelectedOrg(selected)}
              />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalCount > PAGE_LIMIT && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-slate-500 font-medium">
                Showing {offset + 1}–{Math.min(offset + PAGE_LIMIT, totalCount)} of {totalCount}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={offset === 0 || isFetching}
                  onClick={() => setOffset((prev) => Math.max(0, prev - PAGE_LIMIT))}
                  className="rounded-xl text-xs h-8 px-3 gap-1 cursor-pointer font-semibold"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </Button>
                <span className="text-xs font-semibold text-slate-600 px-2">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={offset + PAGE_LIMIT >= totalCount || isFetching}
                  onClick={() => setOffset((prev) => prev + PAGE_LIMIT)}
                  className="rounded-xl text-xs h-8 px-3 gap-1 cursor-pointer font-semibold"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-3xl border border-dashed border-slate-200 text-center space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">No organizations found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              {debouncedSearch
                ? `No organization matching "${debouncedSearch}" under the selected status filter.`
                : 'No organizations found under the selected status filter.'}
            </p>
          </div>
          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={resetFilters}
              className="rounded-xl text-xs h-8 px-3 gap-1.5 cursor-pointer font-semibold"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Filters</span>
            </Button>
          )}
        </div>
      )}
    </div>
  )
}