import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateJobOfferDto } from '../dto/create-job-offer.dto';
import { UpdateJobOfferDto } from '../dto/update-job-offer.dto';
import { Offer, OfferDocument } from 'src/models/offer.schema';
import { CreateReferralDto } from 'src/dto/create-referral.dto';
import { Referral, ReferralDocument } from 'src/models/referral.schema';
import { CreateInterviewDto } from 'src/dto/create-interview.dto';
import { UpdateInterviewDto } from '../dto/update-interview.dto';
import { Interview, InterviewDocument } from 'src/models/interview.schema';
import { CreateFeedbackDto } from 'src/dto/create-feedback.dto';
import { AssessmentResult, AssessmentResultDocument } from 'src/models/assessment-result.schema';
import { UpdateFeedbackDto } from 'src/dto/update-feedback.dto';
import { CreateApplicationDto } from 'src/dto/create-application.dto';
import { UpdateApplicationDto } from 'src/dto/update-application.dto';
import { Application, ApplicationDocument } from 'src/models/application.schema';
import { JobTemplate, JobTemplateDocument } from 'src/models/job-template.schema';
import { JobRequisition, JobRequisitionDocument } from 'src/models/job-requisition.schema';
import { CreateJobTemplateDto } from 'src/dto/create-job-template.dto';
import { CreateJobRequisitionDto } from 'src/dto/create-job-requisition.dto';
import { Onboarding, OnboardingDocument } from 'src/models/onboarding.schema';
import { ApplicationStatus } from 'src/enums/application-status.enum';
import { Contract, ContractDocument } from 'src/models/contract.schema';
import { NotificationLogService } from './notification-log.service';
import { ApplicationStage } from 'src/enums/application-stage.enum';
import { ApplicationStatusHistory, ApplicationStatusHistoryDocument } from 'src/models/application-history.schema';

@Injectable()
export class RecruitmentService {
  constructor(
    @InjectModel(Offer.name)
    private readonly offerModel: Model<OfferDocument>,

    @InjectModel(Referral.name)
    private readonly referralModel: Model<ReferralDocument>,

    @InjectModel(Interview.name)
    private readonly interviewModel: Model<InterviewDocument>,

    @InjectModel(AssessmentResult.name)
    private readonly assessmentResultModel: Model<AssessmentResultDocument>,

    @InjectModel(Application.name)
    private readonly applicationModel: Model<ApplicationDocument>,

    @InjectModel(JobTemplate.name)
    private readonly jobTemplateModel: Model<JobTemplateDocument>,

    @InjectModel(JobRequisition.name)
    private readonly jobRequisitionModel: Model<JobRequisitionDocument>,

    @InjectModel(Onboarding.name)
    private readonly onboardingModel: Model<OnboardingDocument>,

    @InjectModel(Contract.name)
    private readonly contractModel: Model<ContractDocument>,

    @InjectModel(ApplicationStatusHistory.name)
    private readonly applicationHistoryModel: Model<ApplicationStatusHistoryDocument>,

    // Only inject NotificationService, NOT the Notification model
    private readonly notificationLogService: NotificationLogService,
  ) {}

  // offer services

  async createOffer(jobOfferData: CreateJobOfferDto): Promise<OfferDocument> {
  const newOffer = new this.offerModel(jobOfferData);
  const savedOffer = await newOffer.save();

  await this.notificationLogService.sendNotification({
    to: savedOffer.candidateId,
    type: 'Job Offer',
    message: 'Congratulations! Please review your job offer.',
  });

  return savedOffer;
}

  async getOffer(id: string): Promise<OfferDocument> {
    const offer = await this.offerModel.findById(id).exec();
    if (!offer) throw new NotFoundException('offer not found');
    return offer;
  }

  async getAllOffers(): Promise<OfferDocument[]> {
  return this.offerModel.find().exec();
}

  async updateOffer(id: string, jobOfferData: UpdateJobOfferDto): Promise<OfferDocument> {
    const updateOffer = await this.offerModel.findByIdAndUpdate(id, jobOfferData, { new: true });
    if (!updateOffer) throw new NotFoundException('offer not found');
    return updateOffer;
  }

  //referral services

  async createReferral(referralData: CreateReferralDto): Promise<ReferralDocument> {
    const newReferral = new this.referralModel(referralData);
    return newReferral.save();
  }

  async getReferral(id: string): Promise<ReferralDocument> {
    const referral = await this.referralModel.findById(id).exec();
    if (!referral) throw new NotFoundException('referral not found');
    return referral;
  }

  //interview services

  async createInterview(interviewData: CreateInterviewDto): Promise<InterviewDocument> {
  const newInterview = new this.interviewModel(interviewData);

  const application = await this.applicationModel.findById(newInterview.applicationId).exec();
  if (!application) throw new NotFoundException('Application not found');

  await this.notificationLogService.sendNotification({
    to: application.candidateId,
    type: 'Interview Details',
    message: `Your interview has been set.\nDate: ${newInterview.scheduledDate}\nInterview method: ${newInterview.method}`,
  });

  return newInterview.save();
}

  async getAllInterviews(): Promise<InterviewDocument[]> {
    return this.interviewModel.find().exec();
  }

  async getInterview(id: string): Promise<InterviewDocument> {
    const interview = await this.interviewModel.findById(id).exec();
    if (!interview) throw new NotFoundException('interview not found');
    return interview;
  }

  async updateInterview(id: string, interviewData: UpdateInterviewDto): Promise<InterviewDocument> {
    const updatedInterview = await this.interviewModel.findByIdAndUpdate(id, interviewData, { new: true });
    if (!updatedInterview) throw new NotFoundException('interview not found');
    return updatedInterview;
  }

  //allow HR to see all interviews a panel member is assigned to to avoid schedule conflicts
  async getInterviewsByPanelMember(userId: string): Promise<InterviewDocument[]> {
  return this.interviewModel
    .find({ panel: userId })
    .populate('applicationId')
    .sort({ scheduledDate: 1 })
    .exec();
}

  //feedback services

  async createFeedback(feedbackData: CreateFeedbackDto): Promise<AssessmentResultDocument> {
    const newFeedback = new this.assessmentResultModel(feedbackData);

    const savedFeedback = await newFeedback.save();

    //autlink feedback to interview
    await this.interviewModel.findByIdAndUpdate(
    feedbackData.interviewId,
    { feedbackId: savedFeedback._id }
    );

    return newFeedback.save();
  }

  async getAllFeedback(): Promise<AssessmentResultDocument[]> {
    return this.assessmentResultModel.find().exec();
  }

  async getFeedback(id: string): Promise<AssessmentResultDocument> {
    const feedback = await this.assessmentResultModel.findById(id).exec();
    if (!feedback) throw new NotFoundException('feedback not found');
    return feedback;
  }

  //multiple panel members can create feedback during an interview - could be useful for HR to view all feedback
//   async getFeedbackByInterview(interviewId: string): Promise<AssessmentResultDocument[]> {
//   return this.assessmentResultModel
//     .find({ interviewId })
//     .populate('interviewerId')
//     .exec();
// }


  async updateFeedback(id: string, feedbackData: UpdateFeedbackDto): Promise<AssessmentResultDocument> {
    const updatedFeedback = await this.assessmentResultModel.findByIdAndUpdate(id, feedbackData, { new: true });
    if (!updatedFeedback) throw new NotFoundException('feedback not found');
    return updatedFeedback;
  }


  //application services


  async createApplication(applicationData: CreateApplicationDto): Promise<ApplicationDocument> {
    const newApplication = new this.applicationModel(applicationData);

    // Use notificationLogService
    await this.notificationLogService.sendNotification({
      to: newApplication.candidateId,
      type: 'Application Submitted',
      message: 'Your application has been successfully submitted.',
    });

    return newApplication.save();
  }

  async getAllApplications(): Promise<ApplicationDocument[]> {
    return this.applicationModel.find().exec();
  }

  async getApplication(id: string): Promise<ApplicationDocument> {
    const application = await this.applicationModel.findById(id).exec();
    if (!application) throw new NotFoundException('application not found');
    return application;
  }

  async updateApplication(id: string, applicationData: UpdateApplicationDto): Promise<ApplicationDocument> {
  const currentApplication = await this.applicationModel.findById(id);
  if (!currentApplication) throw new NotFoundException('Application not found');

  const updatedApplication = await this.applicationModel.findByIdAndUpdate(id, applicationData, { new: true });
  if (!updatedApplication) throw new NotFoundException('Application not found');

  //Track history when stage or status changes
  if (currentApplication.currentStage !== updatedApplication.currentStage || currentApplication.status !== updatedApplication.status) {
    const changedBy = updatedApplication.assignedHr
    await this.createApplicationHistory({
      applicationId: updatedApplication._id,
      oldStage: currentApplication.currentStage,
      newStage: updatedApplication.currentStage,
      oldStatus: currentApplication.status,
      newStatus: updatedApplication.status,
      changedBy: changedBy, // Use HR who made the change
    });
  }

  // Notification 1: HR Assigned
  if (!currentApplication.assignedHr && updatedApplication.assignedHr) {
    await this.notificationLogService.sendNotification({
      to: updatedApplication.candidateId,
      type: 'Application In Process',
      message: 'Your application is now being reviewed by our HR team.',
    });
  }

  const hrId = updatedApplication.assignedHr;

  // Notification 2: Offer Status
  if (
    currentApplication.status !== ApplicationStatus.OFFER && 
    updatedApplication.status === ApplicationStatus.OFFER && 
    hrId != null
  ) {
    await this.notificationLogService.sendNotification({
      to: updatedApplication.candidateId,
      type: 'Job Offer',
      message: 'Congratulations! You have received a job offer. HR will contact you with details soon.',
    });
  }

  // Notification 3: Rejected Status
  if (currentApplication.status !== ApplicationStatus.REJECTED && updatedApplication.status === ApplicationStatus.REJECTED) {
    await this.notificationLogService.sendNotification({
      to: updatedApplication.candidateId,
      type: 'Application Update',
      message: 'Thank you for your interest. Unfortunately, we have decided to move forward with other candidates.',
    });
  }

  return updatedApplication;
}

  //application history service

  private async createApplicationHistory(historyData: any): Promise<ApplicationStatusHistoryDocument> {
  const newHistory = new this.applicationHistoryModel(historyData);
  return newHistory.save();
}

async getApplicationHistory(applicationId: string): Promise<ApplicationStatusHistoryDocument[]> {
  return this.applicationHistoryModel.find({ applicationId }).populate('changedBy').sort({ createdAt: -1 }).exec();
}

  //template services

  async createJobTemplate(jobTemplateData: CreateJobTemplateDto): Promise<JobTemplateDocument> {
    const newJobTemplate = new this.jobTemplateModel(jobTemplateData);
    return newJobTemplate.save();
  }

  async getAllJobTemplates(): Promise<JobTemplateDocument[]> {
    return this.jobTemplateModel.find().exec();
  }

  async getJobTemplate(id: string): Promise<JobTemplateDocument> {
    const template = await this.jobTemplateModel.findById(id).exec();
    if (!template) throw new NotFoundException('template not found');
    return template;
  }

  async updateJobTemplate(templateId: string, dto: Partial<CreateJobTemplateDto>): Promise<JobTemplateDocument> {
    const updatedTemplate = await this.jobTemplateModel.findByIdAndUpdate(templateId, dto, {
      new: true,
      runValidators: true,
    });
    if (!updatedTemplate) throw new NotFoundException('template not found');
    return updatedTemplate;
  }

  async deleteJobTemplate(id: string): Promise<JobTemplateDocument> {
    const deletedTemplate = await this.jobTemplateModel.findByIdAndDelete(id).exec();
    if (!deletedTemplate) throw new NotFoundException('template not found');
    return deletedTemplate;
  }

  //requisition services

  async createJobRequisition(requisitionData: CreateJobRequisitionDto, templateId: string): Promise<JobRequisitionDocument> {
    const template = await this.jobTemplateModel.findById(templateId);
    if (!template) throw new NotFoundException('template not found');

    const newRequisition = new this.jobRequisitionModel({
      ...requisitionData,
      templateId,
    });

    return newRequisition.save();
  }

  async getAllJobRequisitions(): Promise<JobRequisitionDocument[]> {
    return this.jobRequisitionModel.find().populate('templateId').exec();
  }

  async getJobRequisition(id: string): Promise<JobRequisitionDocument> {
    const requisition = await this.jobRequisitionModel.findById(id).populate('templateId').exec();
    if (!requisition) throw new NotFoundException('requisition not found');
    return requisition;
  }

  async updateJobRequisition(requisitionId: string, dto: Partial<CreateJobRequisitionDto>): Promise<JobRequisitionDocument> {
    const updatedRequisition = await this.jobRequisitionModel.findByIdAndUpdate(requisitionId, dto, {
      new: true,
      runValidators: true,
    });
    if (!updatedRequisition) throw new NotFoundException('requisition not found');
    return updatedRequisition;
  }

  async deleteJobRequisition(id: string): Promise<JobRequisitionDocument> {
    const deletedRequisition = await this.jobRequisitionModel.findByIdAndDelete(id).exec();
    if (!deletedRequisition) throw new NotFoundException('requisition not found');
    return deletedRequisition;
  }
}