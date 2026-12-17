import type { MessageResponse } from './api'

export interface AcademicTermItem {
  academic_year_id: number;
  end_date: string;
  id: number;
  is_active: boolean;
  is_final_term: boolean;
  name: string;
  sequence_number: number;
  start_date: string;
}

export interface AcademicYearItem {
  end_date: string;
  id: number;
  is_active: boolean;
  name: string;
  start_date: string;
  term_system: string;
}

export interface AcademicYearRolloverRequest {
  academic_term_id: number;
  target_academic_year_id: number;
}

export interface AcademicYearRolloverResponse {
  graduated_count: number;
  promoted_count: number;
  retained_count: number;
}

export interface AdmissionDecisionRequest {
  actor_user_id?: number | null;
  reason?: string | null;
  status: string;
}

export interface AdmissionDocumentRequest {
  admission_id?: number;
  document_type: string;
  file_url: string;
  notes?: string | null;
}

export interface AdmissionDocumentResponse {
  admission_id: number;
  document_type: string;
  file_url: string;
  id: number;
  verification_status: string;
}

export interface AdmissionPeriodItem {
  academic_year_id: number;
  admission_type: string;
  grade_level_id?: number | null;
  id: number;
  is_active: boolean;
  name: string;
  registration_end_at: string;
  registration_start_at: string;
}

export interface AdmissionPeriodResponse {
  academic_year_id: number;
  admission_type: string;
  id: number;
  is_active: boolean;
  name: string;
}

export interface AdmissionQuotaItem {
  admission_period_id: number;
  grade_level_id?: number | null;
  id: number;
  is_active: boolean;
  quota_remaining: number;
  quota_total: number;
  quota_used: number;
  track: string;
}

export interface AdmissionQuotaResponse {
  admission_period_id: number;
  grade_level_id?: number | null;
  id: number;
  quota_total: number;
  quota_used: number;
  track: string;
}

export interface AdmissionResponse {
  id: number;
  registration_number: string;
  status: string;
}

export interface AdmissionSummaryItem {
  academic_year_id: number;
  admission_track: string;
  full_name: string;
  gender: string;
  id: number;
  registration_number: string;
  status: string;
  submitted_at: string;
  target_class_room_id?: number | null;
  target_grade_level_id?: number | null;
}

export interface AutoAssignClassesRequest {
  academic_year_id: number;
  grade_level_id: number;
}

export interface AutoAssignClassesResponse {
  assigned_count: number;
  skipped_count: number;
}

export interface CalculateCountResponse {
  processed_count: number;
}

export interface CalculateSubjectSummariesRequest {
  academic_term_id: number;
  teaching_assignment_id: number;
}

export interface CalculateTermReportsRequest {
  academic_term_id: number;
  class_room_id: number;
}

export interface ClassRoomAvailabilityItem {
  available_seats: number;
  capacity: number;
  enrolled_count: number;
  grade_level_id: number;
  id: number;
  name: string;
}

export interface ClassRoomItem {
  academic_year_id: number;
  capacity: number;
  grade_level_id: number;
  homeroom_teacher_id?: number | null;
  id: number;
  name: string;
  specialization?: string | null;
}

export interface CreateAcademicTermRequest {
  academic_year_id: number;
  end_date: string;
  is_active?: boolean | null;
  is_final_term?: boolean | null;
  name: string;
  sequence_number: number;
  start_date: string;
}

export interface CreateAcademicYearRequest {
  end_date: string;
  is_active?: boolean | null;
  name: string;
  start_date: string;
  term_system: string;
}

export interface CreateAdmissionPeriodRequest {
  academic_year_id: number;
  admission_type?: string | null;
  announcement_at?: string | null;
  enrollment_deadline_at?: string | null;
  grade_level_id?: number | null;
  name: string;
  registration_end_at: string;
  registration_start_at: string;
  verification_end_at?: string | null;
}

export interface CreateAdmissionRequest {
  admission: RegisterAdmission;
  applicant_user_id: number;
}

export interface CreateClassRoomRequest {
  academic_year_id: number;
  capacity?: number | null;
  grade_level_id: number;
  homeroom_teacher_id?: number | null;
  name: string;
  placement_criteria?: unknown;
  specialization?: string | null;
}

export interface CreateGradeComponentRequest {
  academic_term_id: number;
  max_score?: number | null;
  name: string;
  teaching_assignment_id: number;
  weight_percentage: number;
}

export interface CreateGradeLevelRequest {
  is_graduation_level?: boolean | null;
  level_order: number;
  name: string;
}

export interface CreateSubjectRequest {
  code: string;
  minimum_passing_grade?: number | null;
  name: string;
  subject_group?: string | null;
}

export interface CreateTeacherApplicationRequest {
  applicant_user_id?: number | null;
  documents?: unknown;
  education_level?: string | null;
  email?: string | null;
  full_name: string;
  major?: string | null;
  nip?: string | null;
  notes?: string | null;
  nuptk?: string | null;
  phone?: string | null;
  vacancy_id: number;
  years_experience?: number | null;
}

export interface CreateTeacherRequest {
  email?: string | null;
  full_name: string;
  gender?: string | null;
  nip?: string | null;
  nuptk?: string | null;
  phone?: string | null;
  user_id?: number | null;
}

export interface CreateTeacherVacancyRequest {
  academic_year_id: number;
  employment_type?: string | null;
  grade_level_id?: number | null;
  position_title: string;
  quota?: number | null;
  required_documents?: unknown;
  subject_id?: number | null;
}

export interface CreateTeachingAssignmentRequest {
  academic_year_id: number;
  class_room_id: number;
  subject_id: number;
  teacher_id: number;
}

export interface CreateTransferRequest {
  admission_id?: number | null;
  notes?: string | null;
  origin_nisn?: string | null;
  origin_school_name: string;
  student_id?: number | null;
  target_academic_term_id?: number | null;
  target_academic_year_id: number;
  target_class_room_id?: number | null;
  target_grade_level_id?: number | null;
  transfer_date?: string | null;
}

export interface EnrollStudent {
  academic_year_id: number;
  address?: string | null;
  admission_id: number;
  class_room_id: number;
  guardian_name?: string | null;
  guardian_phone?: string | null;
  nisn?: string | null;
  placement_method?: string | null;
}

export interface EnrollmentResponse {
  enrollment_id: number;
  nis: string;
  student_id: number;
}

export interface GradeComponentItem {
  academic_term_id: number;
  id: number;
  max_score: number;
  name: string;
  teaching_assignment_id: number;
  weight_percentage: number;
}

export interface GradeLevelItem {
  id: number;
  is_graduation_level: boolean;
  level_order: number;
  name: string;
}

export interface PublicAdmissionDocumentItem {
  created_at: string;
  document_type: string;
  file_url: string;
  id: number;
  notes?: string | null;
  verification_status: string;
}

export interface PublicAdmissionStatusHistoryItem {
  created_at: string;
  from_status?: string | null;
  reason?: string | null;
  to_status: string;
}

export interface PublicAdmissionStatusItem {
  academic_year_id: number;
  admission_period_id?: number | null;
  admission_track: string;
  documents: PublicAdmissionDocumentItem[];
  full_name: string;
  id: number;
  registration_number: string;
  status: string;
  status_history: PublicAdmissionStatusHistoryItem[];
  submitted_at: string;
  target_grade_level_id?: number | null;
}

export interface PublishReportRequest {
  decided_by_teacher_id: number;
  published: boolean;
}

export interface RegisterAdmission {
  academic_year_id: number;
  admission_period_id?: number | null;
  admission_track: string;
  birth_date: string;
  birth_place?: string | null;
  criteria_scores?: unknown;
  full_name: string;
  gender: string;
  is_twin?: boolean | null;
  national_id?: string | null;
  nisn?: string | null;
  notes?: string | null;
  previous_school?: string | null;
  religion?: string | null;
  sibling_group_id?: string | null;
  target_class_room_id?: number | null;
  target_grade_level_id?: number | null;
}

export interface StudentDetailResponse {
  address?: string | null;
  birth_date: string;
  birth_place?: string | null;
  certificate_number?: string | null;
  current_status: string;
  entry_year_name?: string | null;
  full_name: string;
  gender: string;
  graduated_at?: string | null;
  graduation_year_name?: string | null;
  guardian_name?: string | null;
  guardian_phone?: string | null;
  id: number;
  nis: string;
  nisn?: string | null;
  registration_number?: string | null;
  religion?: string | null;
}

export interface StudentGradeItem {
  grade_component_id: number;
  id: number;
  score: number;
  student_enrollment_id: number;
  teacher_notes?: string | null;
}

export interface SubjectItem {
  code: string;
  id: number;
  minimum_passing_grade: number;
  name: string;
  subject_group?: string | null;
}

export interface TeacherApplicationDecisionRequest {
  actor_user_id?: number | null;
  reason?: string | null;
  status: string;
}

export interface TeacherApplicationItem {
  education_level?: string | null;
  email?: string | null;
  full_name: string;
  id: number;
  major?: string | null;
  phone?: string | null;
  status: string;
  vacancy_id: number;
  years_experience: number;
}

export interface TeacherApplicationResponse {
  full_name: string;
  id: number;
  status: string;
  vacancy_id: number;
}

export interface TeacherItem {
  email?: string | null;
  full_name: string;
  gender?: string | null;
  id: number;
  is_active: boolean;
  nip?: string | null;
  nuptk?: string | null;
  phone?: string | null;
  user_id?: number | null;
}

export interface TeacherVacancyItem {
  academic_year_id: number;
  employment_type: string;
  grade_level_id?: number | null;
  id: number;
  position_title: string;
  quota: number;
  status: string;
  subject_id?: number | null;
}

export interface TeacherVacancyResponse {
  academic_year_id: number;
  employment_type: string;
  id: number;
  position_title: string;
  quota: number;
  status: string;
}

export interface TeachingAssignmentItem {
  academic_year_id: number;
  class_room_id: number;
  id: number;
  subject_id: number;
  teacher_id: number;
}

export interface TermReportResponse {
  academic_year_name: string;
  attendance_absent: number;
  attendance_permit: number;
  attendance_sick: number;
  average_score?: number | null;
  class_rank?: number | null;
  final_decision: string;
  homeroom_notes?: string | null;
  id: number;
  is_published: boolean;
  term_name: string;
}

export interface TransferDecisionRequest {
  documents_verified?: boolean | null;
  notes?: string | null;
  status: string;
}

export interface TransferGradeConversionRequest {
  converted_score: number;
  notes?: string | null;
  source_score?: number | null;
  source_term_name?: string | null;
  subject_id: number;
  transfer_id?: number;
}

export interface TransferItem {
  admission_id?: number | null;
  documents_verified: boolean;
  id: number;
  notes?: string | null;
  origin_nisn?: string | null;
  origin_school_name: string;
  status: string;
  student_id?: number | null;
  target_academic_year_id: number;
  target_class_room_id?: number | null;
  target_grade_level_id?: number | null;
}

export interface TransferResponse {
  id: number;
  origin_school_name: string;
  status: string;
  target_academic_year_id: number;
}

export interface UpdateReportAttendanceRequest {
  attendance_absent: number;
  attendance_permit: number;
  attendance_sick: number;
  homeroom_notes?: string | null;
}

export interface UpsertAdmissionQuotaRequest {
  admission_period_id: number;
  grade_level_id?: number | null;
  quota_total: number;
  track: string;
}

export interface UpsertStudentGradeRequest {
  grade_component_id: number;
  score: number;
  student_enrollment_id: number;
  teacher_notes?: string | null;
}

export interface VerifyDocumentRequest {
  notes?: string | null;
  verification_status: string;
  verified_by?: number | null;
}

export interface VerifyDocumentResponse {
  admission_id: number;
  document_type: string;
  id: number;
  notes?: string | null;
  verification_status: string;
  verified_at?: string | null;
}
