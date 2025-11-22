import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateJobOfferDto } from '../dto/create-job-offer.dto';
import { UpdateJobOfferDto } from '../dto/update-job-offer.dto';
import { Offer , OfferDocument } from 'src/models/offer.schema';
import { CreateReferralDto } from 'src/dto/create-referral.dto';
import { Referral, ReferralDocument } from 'src/models/referral.schema';
import { CreateInterviewDto } from 'src/dto/create-interview.dto';
import { UpdateInterviewDto } from '../dto/update-interview.dto'
import { Interview , InterviewDocument } from 'src/models/interview.schema';
import { CreateFeedbackDto } from 'src/dto/create-feedback.dto';
import { AssessmentResult , AssessmentResultDocument } from 'src/models/assessment-result.schema';
import { UpdateFeedbackDto } from 'src/dto/update-feedback.dto';
import { CreateApplicationDto } from 'src/dto/create-application.dto';
import { Application , ApplicationDocument } from 'src/models/application.schema';
import { JobTemplate, JobTemplateDocument } from 'src/models/job-template.schema';
import { JobRequisition, JobRequisitionDocument } from 'src/models/job-requisition.schema';
import { CreateJobPostingDto } from 'src/dto/create-job-posting.dto';
import { CreateJobTemplateDto } from 'src/dto/create-job-template.dto';
import { CreateJobRequisitionDto } from 'src/dto/create-job-requisition.dto';

@Injectable()
export class RecruitmentService {

  constructor(
    @InjectModel(Offer.name) 
    private readonly offerModel: Model<OfferDocument> ,

    @InjectModel(Referral.name)  
    private readonly referralModel: Model<ReferralDocument> ,

    @InjectModel(Interview.name)
    private readonly interviewModel: Model<InterviewDocument>,

    @InjectModel(AssessmentResult.name)
    private readonly assessmentResultModel: Model<AssessmentResultDocument>,

    @InjectModel(Application.name)
    private readonly applicationModel: Model<ApplicationDocument>,

    @InjectModel(JobTemplate.name)
    private readonly jobTemplateModel: Model<JobTemplateDocument>,
    
    @InjectModel(JobRequisition.name)
    private readonly jobRequisitionModel: Model<JobRequisitionDocument>

  ) {}

  //Recruitment process
  async createOffer(jobOfferData: CreateJobOfferDto) : Promise<OfferDocument> {
    const newOffer = new this.offerModel();
    return newOffer.save();
  }

  async createReferral(referralData : CreateReferralDto) : Promise<ReferralDocument>{
    const newReferral = new this.referralModel();
    return newReferral.save();
  }

  async createInterview(interviewData : CreateInterviewDto) : Promise <InterviewDocument>{
    const newInterview = new this.interviewModel();
    return newInterview.save();
  }

  async createFeedback(feedbackData : CreateFeedbackDto) : Promise <AssessmentResultDocument>{
    const newFeedback = new this.assessmentResultModel();
    return newFeedback.save();
  }

  async createApplication(applicationData : CreateApplicationDto) : Promise <ApplicationDocument>{
    const newApplication = new this.applicationModel();
    return newApplication.save();
  }

  async createJobPosting(dto: CreateJobPostingDto): Promise<JobRequisitionDocument> {
  const newTemplate = await this.jobTemplateModel.create(dto.template);
  
  const newRequisition = new this.jobRequisitionModel({...dto.requisition,templateId: newTemplate._id});
  
  return newRequisition.save();
  }

  async getAllJobPostings(): Promise<JobRequisitionDocument[]> {
    return this.jobRequisitionModel.find().populate('templateId').exec();
  }

  async getJobPosting(id: string): Promise<JobRequisitionDocument> {

    const jobPosting = await this.jobRequisitionModel.findById(id).populate('templateId').exec();

    if (!jobPosting) throw new NotFoundException('job posting not found');
    
    return jobPosting;
  }

    async updateOffer(id : string ,jobOfferData: UpdateJobOfferDto) : Promise<OfferDocument>{
    const updateOffer = await this.offerModel.findByIdAndUpdate(id , jobOfferData , { new : true });

    if(!updateOffer) throw new NotFoundException(' offer not found ');
    
    return updateOffer ;

  }

  async updateInterview(id : string ,interviewData: UpdateInterviewDto) : Promise<InterviewDocument>{
    const updatedInterview = await this.interviewModel.findByIdAndUpdate(id , interviewData , { new : true });

    if(!updatedInterview) throw new NotFoundException(' interview not found ');
    
    return updatedInterview ;

  }

  async updateFeedback(id : string ,feedbackData: UpdateFeedbackDto) : Promise<AssessmentResultDocument>{
    const updatedFeedback = await this.assessmentResultModel.findByIdAndUpdate(id , feedbackData , { new : true });

    if(!updatedFeedback) throw new NotFoundException(' feedback not found ');
    
    return updatedFeedback ;

  }

  async updateJobTemplate(templateId: string, dto: Partial<CreateJobTemplateDto>): Promise<JobTemplateDocument> {
  
  const updatedTemplate = await this.jobTemplateModel.findByIdAndUpdate(templateId,dto,{ new: true, runValidators: true } );

  if (!updatedTemplate) throw new NotFoundException('template not found');
  
  return updatedTemplate;
}

async updateJobRequisition(requisitionId: string, dto: Partial<CreateJobRequisitionDto>): Promise<JobRequisitionDocument> {

  const updatedRequisition = await this.jobRequisitionModel.findByIdAndUpdate(requisitionId,dto,{ new: true, runValidators: true } );

  if (!updatedRequisition) throw new NotFoundException('requisition not found');
  
  return updatedRequisition;
}
}


  

