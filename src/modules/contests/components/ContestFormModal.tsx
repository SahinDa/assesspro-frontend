import { useEffect, useState } from 'react'
import {
  Calendar,
  Lock,
  Plus,
  Check,
  Trash2,
  AlertCircle,
  Settings2,
  ListChecks,
  UploadCloud,
  CheckCircle2,
  Loader2,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ContestStatus,
  CorrectAnswer,
  NegativeMarkingOption,
} from '@/config/enums'
import BulkQuestionModal from '@/modules/tests/components/BulkQuestionModal'
import type { QuestionFormData } from '@/modules/tests/utils/testSetValidation'
import type {
  AllowedPlanSummary,
  ContestDetails,
  CreateContestDto,
  CreateQuestionNestedDto,
  UpdateContestDto,
} from '../types/contest.types'

interface ContestFormModalProps {
  isOpen: boolean
  contest: ContestDetails | null
  orgPlans: AllowedPlanSummary[]
  isSubmitting?: boolean
  onClose: () => void
  onSubmit: (
    data: Omit<CreateContestDto, 'organization_id'> | UpdateContestDto
  ) => void
}

interface EditableQuestion extends CreateQuestionNestedDto {
  question_id: string
}

type ModalTab = 'settings' | 'questions'

const STATUS_KEY_TO_ENUM: Record<string, ContestStatus> = {
  Draft: ContestStatus.DRAFT,
  Published: ContestStatus.PUBLISHED,
  Cancelled: ContestStatus.CANCELLED,
}

const ENUM_TO_STATUS_KEY: Record<ContestStatus, string> = {
  [ContestStatus.DRAFT]: 'Draft',
  [ContestStatus.PUBLISHED]: 'Published',
  [ContestStatus.CANCELLED]: 'Cancelled',
}

const OPTION_KEYS = [
  { key: 'option_a', label: 'A', value: CorrectAnswer.A },
  { key: 'option_b', label: 'B', value: CorrectAnswer.B },
  { key: 'option_c', label: 'C', value: CorrectAnswer.C },
  { key: 'option_d', label: 'D', value: CorrectAnswer.D },
] as const

function toDatetimeLocal(iso?: string) {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`
}

export default function ContestFormModal({
  isOpen,
  contest,
  orgPlans,
  isSubmitting = false,
  onClose,
  onSubmit,
}: ContestFormModalProps) {
  const isEdit = Boolean(contest)

  const [activeTab, setActiveTab] = useState<ModalTab>('settings')
  const [isBulkOpen, setIsBulkOpen] = useState(false)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [status, setStatus] = useState<ContestStatus>(ContestStatus.DRAFT)
  const [totalQuestions, setTotalQuestions] = useState(10)
  const [timerMinutes, setTimerMinutes] = useState(30)
  const [positiveMarks, setPositiveMarks] = useState(1)
  const [isNegativeMarking, setIsNegativeMarking] = useState(false)
  const [negativeScore, setNegativeScore] = useState<NegativeMarkingOption>(
    NegativeMarkingOption.ZERO
  )
  const [selectedPlanIds, setSelectedPlanIds] = useState<string[]>([])
  const [questions, setQuestions] = useState<EditableQuestion[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return
    setError(null)
    setActiveTab('settings')

    if (contest) {
      setName(contest.set.name)
      setDescription(contest.set.description ?? '')
      setStartTime(toDatetimeLocal(contest.start_time))
      setEndTime(toDatetimeLocal(contest.end_time))
      setStatus(contest.status)
      setTotalQuestions(contest.set.total_questions)
      setTimerMinutes(contest.set.timer_minutes)
      setPositiveMarks(contest.set.positive_marking_value)
      setIsNegativeMarking(contest.set.is_negative_marking)
      setNegativeScore(
        (Number(contest.set.negative_score_value) as NegativeMarkingOption) ||
          NegativeMarkingOption.ZERO
      )
      setSelectedPlanIds(contest.allowed_plan_ids ?? [])
      setQuestions(
        (contest.set.questions ?? []).map((q) => ({
          question_id: q.question_id,
          question_text: q.question_text,
          option_a: q.option_a,
          option_b: q.option_b,
          option_c: q.option_c,
          option_d: q.option_d,
          correct_answer: q.correct_answer ?? CorrectAnswer.A,
        }))
      )
    } else {
      const now = new Date()
      const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000)
      setName('')
      setDescription('')
      setStartTime(toDatetimeLocal(now.toISOString()))
      setEndTime(toDatetimeLocal(twoHoursLater.toISOString()))
      setStatus(ContestStatus.DRAFT)
      setTotalQuestions(10)
      setTimerMinutes(30)
      setPositiveMarks(1)
      setIsNegativeMarking(false)
      setNegativeScore(NegativeMarkingOption.ZERO)
      setSelectedPlanIds([])
      setQuestions([])
    }
  }, [isOpen, contest])

  const questionsCount = questions.length
  const totalRequired = totalQuestions || 0
  const isQuestionsComplete =
    totalRequired > 0 && questionsCount === totalRequired
  const questionsRemaining = Math.max(0, totalRequired - questionsCount)

  const togglePlan = (planId: string) => {
    setSelectedPlanIds((prev) =>
      prev.includes(planId)
        ? prev.filter((id) => id !== planId)
        : [...prev, planId]
    )
  }

  const addQuestion = () => {
    if (questionsCount >= totalRequired) return
    setQuestions((prev) => [
      ...prev,
      {
        question_id: `q-${Date.now()}`,
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_answer: CorrectAnswer.A,
      },
    ])
    setError(null)
  }

  const updateQuestion = (idx: number, patch: Partial<EditableQuestion>) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, ...patch } : q))
    )
  }

  const removeQuestion = (idx: number) => {
    setQuestions((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleBulkImport = (importedQuestions: QuestionFormData[]) => {
    const mapped: EditableQuestion[] = importedQuestions.map((q, i) => ({
      question_id: `q-${Date.now()}-${i}`,
      question_text: q.question_text,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      correct_answer: q.correct_answer,
    }))
    setQuestions((prev) => {
      const updated = [...prev, ...mapped]
      setTotalQuestions((curr) => Math.max(curr, updated.length))
      return updated
    })
    setError(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Contest title is required.')
      setActiveTab('settings')
      return
    }
    const start = new Date(startTime)
    const end = new Date(endTime)
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
      setError('End time must be after start time.')
      setActiveTab('settings')
      return
    }
    if (!isQuestionsComplete) {
      setError(
        `You must add exactly ${totalRequired} questions before saving. Current: ${questionsCount}/${totalRequired}.`
      )
      setActiveTab('questions')
      return
    }

    const basePayload = {
      name: name.trim(),
      description: description.trim() || undefined,
      total_questions: totalRequired,
      timer_minutes: Number(timerMinutes) || 30,
      positive_marking_value: Number(positiveMarks) || 1,
      is_negative_marking: isNegativeMarking,
      negative_score_value: isNegativeMarking ? negativeScore : undefined,
      start_time: start.toISOString(),
      end_time: end.toISOString(),
      allowed_plan_ids: selectedPlanIds,
      questions: questions.map((q) => ({
        question_text: q.question_text.trim(),
        option_a: q.option_a.trim(),
        option_b: q.option_b.trim(),
        option_c: q.option_c.trim(),
        option_d: q.option_d.trim(),
        correct_answer: q.correct_answer,
      })),
    }

    onSubmit(isEdit ? { ...basePayload, status } : basePayload)
  }

  const visiblePlans = orgPlans.filter(
    (p) => p.is_active || selectedPlanIds.includes(p.plan_id)
  )

  return (
    <>
      <Dialog
        open={isOpen}
        onOpenChange={(open) => !open && !isSubmitting && onClose()}
      >
        <DialogContent className="sm:max-w-[660px] max-h-[90vh] flex flex-col rounded-2xl bg-white p-6 shadow-xl border-slate-200 overflow-hidden">
          <DialogHeader className="space-y-1 shrink-0">
            <DialogTitle className="text-base font-bold text-slate-900">
              {isEdit ? 'Edit Contest' : 'Create New Contest'}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              {isEdit
                ? 'Update schedule, plan access gating, scoring rules, and questions.'
                : `Configure rules and add all ${totalRequired} questions to create this contest.`}
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col flex-1 overflow-hidden space-y-4 pt-2"
          >
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    : 'text-slate-500 hover:bg-slate-100 border border-transparent'
                }`}
              >
                <Settings2 className="h-3.5 w-3.5" />
                Settings & Schedule
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('questions')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === 'questions'
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    : 'text-slate-500 hover:bg-slate-100 border border-transparent'
                }`}
              >
                <ListChecks className="h-3.5 w-3.5" />
                Questions ({questionsCount}/{totalRequired})
              </button>
            </div>

            <div className="flex-1 overflow-y-auto min-h-0 pr-1 space-y-4 py-1">
              {error && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {activeTab === 'settings' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div
                      className={
                        isEdit
                          ? 'sm:col-span-2 space-y-1.5'
                          : 'sm:col-span-3 space-y-1.5'
                      }
                    >
                      <Label className="text-xs font-semibold text-slate-700">
                        Contest Title <span className="text-rose-500">*</span>
                      </Label>
                      <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Weekly Algorithms Blitz #15"
                        className="rounded-xl text-xs h-10 border-slate-200"
                      />
                    </div>

                    {isEdit && (
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700">
                          Status
                        </Label>
                        <Select
                          value={ENUM_TO_STATUS_KEY[status]}
                          onValueChange={(v) => {
                            if (v && STATUS_KEY_TO_ENUM[v] !== undefined) {
                              setStatus(STATUS_KEY_TO_ENUM[v])
                            }
                          }}
                        >
                          <SelectTrigger className="rounded-xl text-xs bg-white h-10 border-slate-200">
                            <SelectValue placeholder="Status" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl text-xs">
                            <SelectItem value="Draft">Draft</SelectItem>
                            <SelectItem value="Published">Published</SelectItem>
                            <SelectItem value="Cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">
                      Description / Instructions{' '}
                      <span className="text-slate-400 font-normal">
                        (Optional)
                      </span>
                    </Label>
                    <Textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Topics covered, rules, or eligibility notes..."
                      rows={2}
                      className="rounded-xl text-xs resize-none border-slate-200"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-semibold text-slate-700 flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-indigo-500" /> Start
                        Time <span className="text-rose-500">*</span>
                      </Label>
                      <Input
                        type="datetime-local"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="rounded-xl text-xs bg-white h-9 border-slate-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-semibold text-slate-700 flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-indigo-500" /> End
                        Time <span className="text-rose-500">*</span>
                      </Label>
                      <Input
                        type="datetime-local"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="rounded-xl text-xs bg-white h-9 border-slate-200"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">
                        Total Questions <span className="text-rose-500">*</span>
                      </Label>
                      <Input
                        type="number"
                        min={10}
                        max={100}
                        value={totalQuestions}
                        onChange={(e) =>
                          setTotalQuestions(Number(e.target.value))
                        }
                        className="text-xs rounded-xl h-10 border-slate-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">
                        Timer (Mins) <span className="text-rose-500">*</span>
                      </Label>
                      <Input
                        type="number"
                        min={1}
                        value={timerMinutes}
                        onChange={(e) =>
                          setTimerMinutes(Number(e.target.value))
                        }
                        className="text-xs rounded-xl h-10 border-slate-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">
                        Marks / Q <span className="text-rose-500">*</span>
                      </Label>
                      <Input
                        type="number"
                        min={1}
                        max={100}
                        value={positiveMarks}
                        onChange={(e) =>
                          setPositiveMarks(Number(e.target.value))
                        }
                        className="text-xs rounded-xl h-10 border-slate-200"
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-slate-800">
                          Negative Marking
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Deduct marks for incorrect attempts in this contest
                        </p>
                      </div>
                      <Switch
                        checked={isNegativeMarking}
                        onCheckedChange={(checked) => {
                          setIsNegativeMarking(checked)
                          setNegativeScore(
                            checked
                              ? NegativeMarkingOption.QUARTER
                              : NegativeMarkingOption.ZERO
                          )
                        }}
                      />
                    </div>

                    {isNegativeMarking && (
                      <div className="pt-2 border-t border-slate-200 space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700">
                          Penalty Score Value
                        </Label>
                        <Select
                          value={String(negativeScore)}
                          onValueChange={(val) =>
                            setNegativeScore(
                              Number(val) as NegativeMarkingOption
                            )
                          }
                        >
                          <SelectTrigger className="w-full h-9 rounded-xl text-xs bg-white border-slate-200">
                            <SelectValue placeholder="Select penalty mark" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl border-slate-200 bg-white">
                            <SelectItem
                              value={String(NegativeMarkingOption.QUARTER)}
                              className="text-xs"
                            >
                              -0.25 (Quarter mark deduction)
                            </SelectItem>
                            <SelectItem
                              value={String(NegativeMarkingOption.HALF)}
                              className="text-xs"
                            >
                              -0.50 (Half mark deduction)
                            </SelectItem>
                            <SelectItem
                              value={String(NegativeMarkingOption.ONE)}
                              className="text-xs"
                            >
                              -1.00 (Full mark deduction)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5 text-indigo-500" />
                        Allowed Subscription Plans
                      </label>
                      <span className="text-[11px] text-slate-500">
                        {selectedPlanIds.length === 0
                          ? 'Open to all enrolled students'
                          : `${selectedPlanIds.length} plan(s) selected`}
                      </span>
                    </div>
                    {visiblePlans.length === 0 ? (
                      <p className="text-[11px] text-slate-500 italic">
                        No subscription plans available. Contest will be open to
                        all enrolled students.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {visiblePlans.map((plan) => {
                          const isSelected = selectedPlanIds.includes(
                            plan.plan_id
                          )
                          return (
                            <button
                              key={plan.plan_id}
                              type="button"
                              onClick={() => togglePlan(plan.plan_id)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
                                isSelected
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                              }`}
                            >
                              <span>{plan.name}</span>
                              {!plan.is_active && (
                                <Badge
                                  variant="outline"
                                  className="text-[9px] py-0 px-1 bg-amber-50 text-amber-700 border-amber-200"
                                >
                                  Retired
                                </Badge>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold text-slate-700">
                        Questions in this Contest
                      </p>
                      <Badge
                        variant="outline"
                        className={`text-[11px] font-semibold ${
                          isQuestionsComplete
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {questionsCount} / {totalRequired} Added
                      </Badge>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsBulkOpen(true)}
                        className="rounded-xl text-xs h-8 px-2.5 gap-1.5 border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <UploadCloud className="h-3.5 w-3.5 text-slate-400" />{' '}
                        Bulk Import
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={questionsCount >= totalRequired}
                        onClick={addQuestion}
                        className="rounded-xl text-xs h-8 px-2.5 gap-1.5 border-indigo-200 text-indigo-600 hover:bg-indigo-50 cursor-pointer disabled:opacity-50"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Question
                      </Button>
                    </div>
                  </div>

                  {questions.length === 0 ? (
                    <div className="text-center py-8 px-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 space-y-2">
                      <p className="text-xs text-slate-500">
                        Please add {totalRequired} questions to enable creating
                        this contest.
                      </p>
                      <div className="flex items-center justify-center gap-3">
                        <Button
                          type="button"
                          variant="link"
                          size="sm"
                          onClick={addQuestion}
                          className="text-xs text-indigo-600 font-semibold cursor-pointer"
                        >
                          + Add Manually
                        </Button>
                        <span className="text-slate-300 text-xs">•</span>
                        <Button
                          type="button"
                          variant="link"
                          size="sm"
                          onClick={() => setIsBulkOpen(true)}
                          className="text-xs text-slate-600 font-semibold cursor-pointer"
                        >
                          Bulk JSON Import
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {questions.map((q, idx) => (
                        <div
                          key={q.question_id}
                          className="p-4 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-3 transition-all hover:border-indigo-200"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-800 bg-slate-100 rounded-lg px-2 py-0.5">
                              Question {idx + 1}
                            </span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeQuestion(idx)}
                              className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>

                          <Textarea
                            placeholder="Enter question statement..."
                            rows={2}
                            value={q.question_text}
                            onChange={(e) =>
                              updateQuestion(idx, {
                                question_text: e.target.value,
                              })
                            }
                            className="text-xs rounded-xl bg-slate-50/60 border-slate-200 focus-visible:ring-indigo-500 resize-none"
                          />

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {OPTION_KEYS.map((opt) => {
                              const isSelected = q.correct_answer === opt.value
                              return (
                                <div
                                  key={opt.key}
                                  className={`flex items-center gap-2 rounded-xl border p-1.5 transition-all ${
                                    isSelected
                                      ? 'border-emerald-300 bg-emerald-50/40 ring-1 ring-emerald-300/60'
                                      : 'border-slate-200 bg-white'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuestion(idx, {
                                        correct_answer: opt.value,
                                      })
                                    }
                                    className={`h-7 w-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                      isSelected
                                        ? 'bg-emerald-600 text-white shadow-xs'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                                    title="Click to mark as correct answer"
                                  >
                                    {isSelected ? (
                                      <CheckCircle2 className="h-4 w-4" />
                                    ) : (
                                      opt.label
                                    )}
                                  </button>
                                  <Input
                                    placeholder={`Option ${opt.label}`}
                                    value={q[opt.key]}
                                    onChange={(e) =>
                                      updateQuestion(idx, {
                                        [opt.key]: e.target.value,
                                      })
                                    }
                                    className="text-xs h-7 border-0 shadow-none focus-visible:ring-0 p-0"
                                  />
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <DialogFooter className="pt-3 gap-2 sm:gap-2 shrink-0 border-t border-slate-100 flex items-center justify-between">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isSubmitting}
                onClick={onClose}
                className="rounded-xl text-xs border-slate-200 h-9 cursor-pointer"
              >
                Cancel
              </Button>

              {isQuestionsComplete ? (
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmitting}
                  className="rounded-xl text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold h-9 px-4 gap-1.5 shadow-xs cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {isEdit ? 'Saving...' : 'Creating...'}
                    </>
                  ) : isEdit ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Save Contest Changes
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" /> Create Contest (
                      {questionsCount}/{totalRequired})
                    </>
                  )}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setActiveTab('questions')}
                  className="rounded-xl text-xs bg-slate-100 text-slate-600 hover:bg-slate-200 font-medium h-9 px-3.5 gap-1.5 cursor-pointer"
                >
                  <span>
                    Add {questionsRemaining} more question
                    {questionsRemaining > 1 ? 's' : ''} to create (
                    {questionsCount}/{totalRequired})
                  </span>
                </Button>
              )}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <BulkQuestionModal
        isOpen={isBulkOpen}
        onClose={() => setIsBulkOpen(false)}
        onImport={handleBulkImport}
      />
    </>
  )
}