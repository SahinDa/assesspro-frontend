import { useState, useEffect, useMemo } from 'react'
import {
  BookOpen,
  MoreHorizontal,
  Edit3,
  Trash2,
  Layers,
  ArrowRight,
  Plus,
  FolderPlus,
  ShieldAlert,
  Filter,
  Power,
  Bookmark,
  Users,
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import TestFormModal from '../components/TestFormModal'
import DeleteTestDialog from '../components/DeleteTestDialog'
import TestSetsView from './TestSetsView'
import type { TestFormData } from '../utils/testValidation'
import { UserRole, type UserRoleType, TestStatus, BookmarkType, BookmarkTarget } from '@/config/enums'
import type { TestListItem } from '../types/test.types'
import { useTestList, useTestCount } from '../api/useTestQueries'
import { useTestMutations } from '../api/useTestMutations'
import { useActiveOrgId } from '@/hooks/useActiveOrgId'
import BookmarkToggleButton from "@/modules/bookmarks/components/BookmarkToggleButton";
import { useToggleBookmarkMutation } from '@/modules/bookmarks/api/useToggleBookmarkMutation'

export interface TestItem {
  id: string
  name: string
  description: string
  setsCount: number
  status: TestStatus
  is_bookmarked?: boolean
  is_student_bookmarked?: boolean
}

export interface TestsViewProps {
  userRole?: UserRoleType
  readOnly?: boolean
  orgId?: string
  onStartTestSet?: (setId: string, testName: string) => void
}

export default function TestsView({
  userRole = UserRole.ORGANIZATION,
  readOnly = false,
  orgId: propOrgId,
  onStartTestSet,
}: TestsViewProps) {

  const { orgId, canManageTests, isAdmin: isTenantAdmin } = useActiveOrgId(propOrgId)


  const isStudent = userRole === UserRole.STUDENT
  const isAdmin = userRole === UserRole.ADMIN || isTenantAdmin || readOnly
  const isOrgAuthor = canManageTests && !readOnly

  const PAGE_SIZE = 12 // or whatever items per page you want
  const [currentPage, setCurrentPage] = useState(1)
  const offset = (currentPage - 1) * PAGE_SIZE
  const [selectedStatus, setSelectedStatus] = useState<string>(
    isStudent ? String(TestStatus.ACTIVE) : 'ALL'
  )

  const activeStatusFilter: TestStatus | undefined = useMemo(() => {
    if (isStudent || selectedStatus === 'ACTIVE') return TestStatus.ACTIVE
    if (selectedStatus === 'ON_HOLD') return TestStatus.ON_HOLD
    if (selectedStatus === 'DELETED') return TestStatus.DELETED
    return undefined // 'ALL'
  }, [isStudent, selectedStatus])

  // Queries
  const { data: rawTests = [], isLoading } = useTestList({ offset, limit: PAGE_SIZE, status: activeStatusFilter }, orgId)
  const { data: totalCount = 0 } = useTestCount({ status: activeStatusFilter, id: orgId })
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))

  // Mutations
  const { createTest, updateTest, deleteTest, toggleStatus } = useTestMutations()
  const { mutate: toggleBookmark, isPending: isBookmarkPending, variables: pendingBookmarkVars } =
    useToggleBookmarkMutation()

  const handleToggleBookmark = (test: TestItem, target?: BookmarkTarget) => {
    toggleBookmark({
      item_id: test.id,
      item_type: BookmarkType.TEST,
      // For Student: target_type is omitted
      // For Organization: uses passed target or defaults to BookmarkTarget.ORGANIZATION
      ...(!isStudent && { target_type: target ?? BookmarkTarget.ORGANIZATION }),
    })
  }

  // Map server items to component's existing TestItem structure so zero UI code changes
  const tests: TestItem[] = rawTests.map((t) => ({
    id: t.test_id,
    name: t.name,
    description: t.description || '',
    setsCount: t.total_set ?? 0,
    status: t.status,
    is_bookmarked: Boolean(t.is_bookmarked),
    is_student_bookmarked: Boolean(t.is_student_bookmarked),
  }))


  const [selectedTest, setSelectedTest] = useState<TestItem | null>(null)
  const [modalState, setModalState] = useState<{
    isOpen: boolean
    test: TestItem | null
  }>({
    isOpen: false,
    test: null,
  })
  const [deletingTest, setDeletingTest] = useState<TestItem | null>(null)


  // Reset page when filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [orgId, selectedStatus])

  // 1. If a test is selected, render Test Sets View
  if (selectedTest) {
    return (
      <TestSetsView
        testId={selectedTest.id}
        testName={selectedTest.name}
        orgId={orgId}
        userRole={userRole}
        readOnly={isAdmin}
        onBack={() => setSelectedTest(null)}
        onTakeTestSet={(setId) => onStartTestSet?.(setId, selectedTest.name)}
      />
    )
  }

  const handleSaveTest = async (data: TestFormData, id?: string) => {
    try {
      if (id) {
        await updateTest.mutateAsync({
          testId: id,
          payload: {
            name: data.name,
            description: data.description?.trim() || undefined,
          },
        })
      } else {
        await createTest.mutateAsync({
          name: data.name,
          description: data.description?.trim() || undefined,
        })
      }
      setModalState({ isOpen: false, test: null })
    } catch (error) {
      console.error('Failed to save test:', error)
    }
  }

  const handleToggleStatus = async (test: TestItem) => {
    try {
      await toggleStatus.mutateAsync({
        testId: test.id,
      })
    } catch (error) {
      console.error('Failed to toggle test status:', error)
    }
  }

  const handleConfirmDelete = async (id: string) => {
    try {
      await deleteTest.mutateAsync({ testId: id })
      setDeletingTest(null)
      if (tests.length === 1 && currentPage > 1) setCurrentPage((p) => p - 1)
    } catch (error) {
      console.error('Failed to delete test:', error)
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              {isAdmin ? 'Audit Test Catalog' : isStudent ? 'Enrolled Tests' : 'Tests'}
            </h2>
            <Badge variant="secondary" className="text-[11px] font-semibold bg-slate-100 text-slate-600 rounded-lg px-2">
              {totalCount > 0 ? totalCount : tests.length} {isStudent ? 'Available' : 'Total'}
            </Badge>
            {isAdmin && (
              <Badge variant="outline" className="text-[10px] font-bold bg-amber-50 text-amber-800 border-amber-200">
                Read-Only Audit
              </Badge>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {isAdmin
              ? 'Read-only inspection of tenant tests, questions, and scoring configurations.'
              : isStudent
                ? 'Select an active test series to practice questions and attempt timed mock evaluations.'
                : 'Create, organize, and manage your tests and underlying test sets.'}
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          {/* 1. Status Filter dropdown (Hidden for students) */}
          {!isStudent && (
            <div className="flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="h-9 w-[130px] rounded-xl text-xs bg-white border-slate-200">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl text-xs z-30">
                  <SelectItem value="ALL">All</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="ON_HOLD">On Hold</SelectItem>
                  {isAdmin && (
                    <SelectItem value="DELETED">Deleted</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          )}
          {/* Create Test: ONLY Organization Authors, never Admin or Student */}
          {isOrgAuthor && tests.length > 0 && (
            <Button
              onClick={() => setModalState({ isOpen: true, test: null })}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl h-10 px-4 gap-2 shadow-xs cursor-pointer shrink-0"
            >
              <Plus className="h-4 w-4" /> Create Test
            </Button>
          )}
        </div>
      </div>

      {/* Grid vs Empty State */}
      {tests.length === 0 && !isLoading ? (
        <div className="min-h-[50vh] flex items-center justify-center p-4">
          <div className="text-center space-y-4 max-w-sm w-full bg-white border border-slate-200/80 rounded-3xl p-8 shadow-xs">
            <div className="h-14 w-14 mx-auto rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-inner">
              <FolderPlus className="h-7 w-7" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                {isAdmin ? 'No Tests Found for Tenant' : isStudent ? 'No Tests Available' : 'No Tests Created Yet'}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {isAdmin
                  ? 'This organization has not created or published any tests yet.'
                  : isStudent
                    ? 'There are currently no active mock tests published for your enrolled tier.'
                    : 'Create a test to group and manage your test sets.'}
              </p>
            </div>

            {isOrgAuthor && (
              <Button
                onClick={() => setModalState({ isOpen: true, test: null })}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl h-10 px-5 gap-2 shadow-xs cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Create Test
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tests.map((test) => (
              <Card
                key={test.id}
                onClick={() => setSelectedTest(test)}
                className="group relative rounded-2xl border border-slate-200/80 bg-white hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-50/50 transition-all duration-200 flex flex-col justify-between overflow-hidden cursor-pointer"
              >
                <div className="h-1.5 w-full bg-linear-to-r from-indigo-500 via-indigo-400 to-sky-400 opacity-80" />

                <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-linear-to-br from-indigo-50 to-indigo-100/60 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 group-hover:scale-105 transition-transform duration-200">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <Badge
                        variant="outline"
                        className="text-[11px] font-medium text-indigo-600 bg-indigo-50/50 border-indigo-100/80 gap-1.5 py-0.5"
                      >
                        <Layers className="h-3 w-3" />
                        <span>{test.setsCount} {test.setsCount === 1 ? 'Set' : 'Sets'}</span>
                      </Badge>
                      {isStudent && test.is_student_bookmarked && (
                        <Badge
                          variant="secondary"
                          className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] font-semibold gap-1 py-0.5"
                        >
                          <Bookmark className="h-3 w-3 fill-amber-500 text-amber-500" /> Curated
                        </Badge>
                      )}
                    </div>

                    {/* 3-Dot menu: ONLY Organization Authors, hidden in read-only audit and student */}
                    {isStudent && (
                      <div onClick={(e) => e.stopPropagation()}>
                        <BookmarkToggleButton
                          isBookmarked={test.is_bookmarked}
                          isLoading={isBookmarkPending && (pendingBookmarkVars as any)?.item_id === test.id}
                          onToggle={() => handleToggleBookmark(test)}
                        />
                      </div>
                    )}
                    {isOrgAuthor && (

                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        {/* Visual indicator when ANY bookmark is active */}
                        {(test.is_bookmarked || test.is_student_bookmarked) && (
                          <div
                            title={
                              test.is_bookmarked && test.is_student_bookmarked
                                ? 'Bookmarked for Org & Students'
                                : test.is_bookmarked
                                  ? 'Bookmarked for Org'
                                  : 'Bookmarked for Students'
                            }
                            className="h-7 px-2 rounded-lg bg-amber-50 border border-amber-200 flex items-center gap-1 text-[11px] font-semibold text-amber-700"
                          >
                            <Bookmark className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            {test.is_bookmarked && test.is_student_bookmarked ? (
                              <span>Org & Student</span>
                            ) : test.is_bookmarked ? (
                              <span>Org</span>
                            ) : (
                              <span>Student</span>
                            )}
                          </div>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer outline-none border-0 bg-transparent">
                            <MoreHorizontal className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-52 rounded-xl p-1 shadow-lg border-slate-200 bg-white z-30">
                            {/* Bookmark for Organization */}
                            {/* Bookmark for Organization */}
                            <DropdownMenuItem
                              disabled={test.status !== TestStatus.ACTIVE}
                              onClick={() => test.status === TestStatus.ACTIVE && handleToggleBookmark(test, BookmarkTarget.ORGANIZATION)}
                              className={`text-xs font-medium gap-2 rounded-lg py-2 ${test.status !== TestStatus.ACTIVE
                                  ? 'opacity-40 cursor-not-allowed text-slate-400'
                                  : 'cursor-pointer text-slate-700 hover:bg-slate-50'
                                }`}
                            >
                              <Bookmark
                                className={`h-3.5 w-3.5 ${test.is_bookmarked ? 'fill-indigo-600 text-indigo-600' : 'text-indigo-600'
                                  }`}
                              />
                              <span>{test.is_bookmarked ? 'Remove Org Bookmark' : 'Bookmark for Organization'}</span>
                            </DropdownMenuItem>

                            {/* Bookmark for Students */}
                            <DropdownMenuItem
                              disabled={test.status !== TestStatus.ACTIVE}
                              onClick={() => test.status === TestStatus.ACTIVE && handleToggleBookmark(test, BookmarkTarget.STUDENT)}
                              className={`text-xs font-medium gap-2 rounded-lg py-2 ${test.status !== TestStatus.ACTIVE
                                  ? 'opacity-40 cursor-not-allowed text-slate-400'
                                  : 'cursor-pointer text-slate-700 hover:bg-slate-50'
                                }`}
                            >
                              <Users
                                className={`h-3.5 w-3.5 ${test.is_student_bookmarked ? 'fill-amber-500 text-amber-500' : 'text-amber-500'
                                  }`}
                              />
                              <span>{test.is_student_bookmarked ? 'Remove Student Bookmark' : 'Bookmark for Students'}</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="my-1 bg-slate-100" />
                            <DropdownMenuItem
                              onClick={() => handleToggleStatus(test)}
                              className="text-xs font-medium gap-2 rounded-lg cursor-pointer py-2 text-slate-700 hover:bg-slate-50"
                            >
                              <Power className={`h-3.5 w-3.5 ${test.status === TestStatus.ACTIVE ? 'text-amber-500' : 'text-emerald-500'}`} />
                              <span>{test.status === TestStatus.ACTIVE ? 'Put On Hold' : 'Activate'}</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => setModalState({ isOpen: true, test })}
                              className="text-xs font-medium gap-2 rounded-lg cursor-pointer py-2 text-slate-700 hover:bg-slate-50"
                            >
                              <Edit3 className="h-3.5 w-3.5 text-slate-400" />
                              <span>Edit</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="my-1 bg-slate-100" />
                            <DropdownMenuItem
                              onClick={() => setDeletingTest(test)}
                              className="text-xs font-medium gap-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer py-2"
                            >
                              <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                              <span>Delete</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5 flex-1">
                    <h3 className="text-sm font-bold text-slate-900 tracking-tight leading-snug group-hover:text-indigo-600 transition-colors line-clamp-1">
                      {test.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-normal">
                      {test.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className="pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedTest(test)
                      }}
                      className="w-full h-9 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50/70 border-slate-200 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 flex items-center justify-between px-3.5 transition-all cursor-pointer group/btn"
                    >
                      <span>
                        {isAdmin ? 'Inspect Test Sets' : isStudent ? 'Explore Test Sets' : 'Manage Test Sets'}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover/btn:text-white group-hover/btn:translate-x-0.5 transition-transform" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <p className="text-xs text-slate-500">
                Page <span className="font-semibold text-slate-700">{currentPage}</span> of{' '}
                <span className="font-semibold text-slate-700">{totalPages}</span>
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                  className="h-8 px-3 text-xs"
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="h-8 px-3 text-xs"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
      {/* Organization Author Modals */}
      {isOrgAuthor && (
        <>
          <TestFormModal
            isOpen={modalState.isOpen}
            test={modalState.test}
            onClose={() => setModalState({ isOpen: false, test: null })}
            onSubmit={handleSaveTest}
          />

          <DeleteTestDialog
            isOpen={Boolean(deletingTest)}
            test={deletingTest}
            onClose={() => setDeletingTest(null)}
            onConfirm={() => deletingTest && handleConfirmDelete(deletingTest.id)}
          />
        </>
      )}
    </div>
  )
}