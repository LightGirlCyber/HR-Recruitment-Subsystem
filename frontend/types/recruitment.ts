import { ApplicationStage } from '../../backend/src/recruitment/enums/application-stage.enum';
import { ApplicationStatus } from '../../backend/src/recruitment/enums/application-status.enum';
import { ApprovalStatus } from '../../backend/src/recruitment/enums/approval-status.enum';
import { DocumentType } from '../../backend/src/recruitment/enums/document-type.enum';
import { InterviewMethod } from '../../backend/src/recruitment/enums/interview-method.enum';
import { InterviewStatus } from '../../backend/src/recruitment/enums/interview-status.enum';
import { OfferFinalStatus } from '../../backend/src/recruitment/enums/offer-final-status.enum';
import { OfferResponseStatus } from '../../backend/src/recruitment/enums/offer-response-status.enum';
import { OnboardingTaskStatus } from '../../backend/src/recruitment/enums/onboarding-task-status.enum';
import { TerminationInitiation } from '../../backend/src/recruitment/enums/termination-initiation.enum';
import { TerminationStatus } from '../../backend/src/recruitment/enums/termination-status.enum';


export interface JobTemplate {
  _id: string;
  title: string;
  department: string;
  qualifications: string[];
  skills: string[];
  description?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface JobRequisition {
  _id: string;
  requisitionId: string;
  templateId?: string;
  openings: number;
  location: string;
  hiringManagerId: string;
  publishStatus?: string;
  postingDate?: string;
  expiryDate?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Referral {
  _id: string;
  referringEmployeeId: string;
  candidateId: string;
  role: string;
  level: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Application {
  _id: string;
  candidateId: string;
  requisitionId: string;
  cvUrl: string;
  coverLetter: string;
  currentStage: ApplicationStage;
  status: ApplicationStatus;
  assignedHr?: string;
  submittedAt: string;
  updatedAt?: string;
}

export interface Interview {
  _id: string;
  applicationId: string;
  scheduledDate: string;
  stage: string;
  method: InterviewMethod;
  videoLink?: string;
  location?: string;
  panel: string[];
  feedbackId?: string;
  status: InterviewStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface Feedback {
  _id: string;
  interviewId: string;
  interviewerId: string;
  score: number;
  technicalSkills?: number;
  communication?: number;
  culturalFit?: number;
  comments: string;
  recommendation: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Offer {
  _id: string;
  candidateId: string;
  applicationId: string;
  salary: number;
  startDate: string;
  deadline: string;
  benefits?: string;
  terms?: string;
  offerLetterUrl?: string;
  applicantResponse: OfferResponseStatus;
  finalStatus?: OfferFinalStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface ApplicationHistory {
  _id: string;
  applicationId: string;
  oldStage: ApplicationStage;
  newStage: ApplicationStage;
  oldStatus: ApplicationStatus;
  newStatus: ApplicationStatus;
  changedBy: string;
  createdAt: string;
}