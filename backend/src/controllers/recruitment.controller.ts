import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { RecruitmentService } from '../services/recruitment.service';
import { CreateJobOfferDto } from '../dto/create-job-offer.dto';
import { UpdateJobOfferDto } from '../dto/update-job-offer.dto';
import { CreateReferralDto } from 'src/dto/create-referral.dto';
import { CreateInterviewDto } from 'src/dto/create-interview.dto';
import { UpdateInterviewDto } from 'src/dto/update-interview.dto';
import { CreateFeedbackDto } from 'src/dto/create-feedback.dto';
import { UpdateFeedbackDto } from 'src/dto/update-feedback.dto';
import { CreateApplicationDto } from 'src/dto/create-application.dto';
import { CreateJobPostingDto } from 'src/dto/create-job-posting.dto';
import { UpdateJobTemplateDto } from 'src/dto/update-job-template.dtos';
import { UpdateJobRequisitionDto } from 'src/dto/update-job-requisition.dto';

@Controller('recruitment')
export class RecruitmentController {
  constructor(private readonly recruitmentService: RecruitmentService) {}

  //no idea what to have in get functions 
  //create job offer , create job letter , create job posting - for HR

  @Get()
  async getAllJobPostings() {
    return this.recruitmentService.getAllJobPostings();
  }

  // GET ONE - GET /job-postings/:id
  @Get(':id')
  async getJobPosting(@Param('id') id: string) {
    return this.recruitmentService.getJobPosting(id);
  }

  @Post()
  createOffer(@Body() createJobOfferDto: CreateJobOfferDto ) {
    return this.recruitmentService.createOffer(createJobOfferDto);
  }

  @Post()
  createReferral(@Body() createReferralDto: CreateReferralDto ) {
    return this.recruitmentService.createReferral(createReferralDto);
  }

  @Post()
  createInterview(@Body() createInterviewDto: CreateInterviewDto ) {
    return this.recruitmentService.createInterview(createInterviewDto);
  }

  @Post()
  createFeedback(@Body() createFeedbackDto: CreateFeedbackDto) {
    return this.recruitmentService.createFeedback(createFeedbackDto);
  }

  @Post()
  createApplication(@Body() createApplicationDto: CreateApplicationDto){
    return this.recruitmentService.createApplication(createApplicationDto);
  }

  @Post()
  async createJobPosting(@Body() dto: CreateJobPostingDto) {
    return this.recruitmentService.createJobPosting(dto);
  }

  @Patch(':id')
  updateOffer(@Param('id') id: string, @Body() updateJobOfferDto: UpdateJobOfferDto) {
    return this.recruitmentService.updateOffer(id, updateJobOfferDto);
  }

  @Patch(':id')
  updateInerview(@Param('id') id: string, @Body() updateInterviewDto: UpdateInterviewDto) {
    return this.recruitmentService.updateInterview(id, updateInterviewDto);
  }

  @Patch(':id')
  updateFeedback(@Param('id') id: string, @Body() updateFeedbackDto: UpdateFeedbackDto) {
    return this.recruitmentService.updateFeedback(id, updateFeedbackDto);
  }

  @Patch('template/:templateId')
  async updateTemplate(@Param('templateId') templateId: string,@Body() dto: UpdateJobTemplateDto) {
  return this.recruitmentService.updateJobTemplate(templateId, dto);
  }

  @Patch(':id')
  async updateRequisition(@Param('id') id: string,@Body() dto: UpdateJobRequisitionDto) {
    return this.recruitmentService.updateJobRequisition(id, dto);
  }

  //-------------------------------------refer
  // @Post()
  // create(@Body() createJobOfferDto: CreateJobOfferDto) {
  //   return this.recruitmentService.create(createRecruitmentDto);
  // }

  // @Get()
  // findAll() {
  //   return this.recruitmentService.findAll();
  // }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.recruitmentService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateRecruitmentDto: UpdateRecruitmentDto) {
  //   return this.recruitmentService.update(+id, updateRecruitmentDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.recruitmentService.remove(+id);
  // }

}
