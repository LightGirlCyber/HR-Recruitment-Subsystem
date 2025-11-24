import { Controller, Get, Post, Patch, Body, Param } from '@nestjs/common';
import { OffboardingService } from '../services/offboarding.service';

import { CreateOffboardingCaseDto } from '../dto/create-offboarding-case.dto';
import { UpdateOffboardingCaseDto } from '../dto/update-offboarding-case.dto';
import { ApprovalDto } from '../dto/approval.dto';
import { ClearanceActionDto } from '../dto/clearance-action.dto';
import { ScheduleExitInterviewDto } from '../dto/schedule-exit-interview.dto';
import { SubmitExitInterviewDto } from '../dto/submit-exit-interview.dto';
import { FinalSettlementDto } from '../dto/final-settlement.dto';

@Controller('offboarding')
export class OffboardingController {
  constructor(private readonly offboardingService: OffboardingService) {}

  // -----------------------------------------
  // 3.1 Offboarding Initiation APIs
  // -----------------------------------------

  @Post('resignation')
  initiateResignation(@Body() dto: CreateOffboardingCaseDto) {
    return this.offboardingService.initiateResignation(dto);
  }

  @Post('termination')
  initiateTermination(@Body() dto: CreateOffboardingCaseDto) {
    return this.offboardingService.initiateTermination(dto);
  }

  @Get('cases')
  getAllCases() {
    return this.offboardingService.getAllCases();
  }

  @Get('cases/:id')
  getCaseById(@Param('id') id: string) {
    return this.offboardingService.getCaseById(id);
  }

  @Get('my-resignation')
  getMyResignationStatus() {
    return this.offboardingService.getMyResignationStatus();
  }

  // -----------------------------------------
  // 3.2 Approval Workflow
  // -----------------------------------------

  @Patch('cases/:id/approve')
  approveCase(@Param('id') id: string, @Body() dto: ApprovalDto) {
    return this.offboardingService.approveCase(id, dto);
  }

  @Patch('cases/:id/reject')
  rejectCase(@Param('id') id: string, @Body() dto: ApprovalDto) {
    return this.offboardingService.rejectCase(id, dto);
  }

  @Get('cases/:id/approvals')
  getApprovalChain(@Param('id') id: string) {
    return this.offboardingService.getApprovalChain(id);
  }

  @Get('pending-approvals')
  getPendingApprovals() {
    return this.offboardingService.getPendingApprovals();
  }

  // -----------------------------------------
  // 3.3 Clearance
  // -----------------------------------------

  @Post('cases/:id/clearance/generate')
  generateClearance(@Param('id') id: string) {
    return this.offboardingService.generateClearance(id);
  }

  @Get('cases/:id/clearance')
  getClearance(@Param('id') id: string) {
    return this.offboardingService.getClearance(id);
  }

  @Patch('clearance/:itemId/complete')
  completeClearanceItem(
    @Param('itemId') itemId: string,
    @Body() dto: ClearanceActionDto,
  ) {
    return this.offboardingService.completeClearanceItem(itemId, dto);
  }

  @Get('clearance/my-items')
  getMyClearanceItems() {
    return this.offboardingService.getMyClearanceItems();
  }

  @Patch('clearance/:itemId/sign-off')
  signOffClearance(
    @Param('itemId') itemId: string,
    @Body() dto: ClearanceActionDto,
  ) {
    return this.offboardingService.signOffClearance(itemId, dto);
  }

  // -----------------------------------------
  // 3.4 Exit Interview
  // -----------------------------------------

  @Post('cases/:id/exit-interview/schedule')
  scheduleExitInterview(
    @Param('id') id: string,
    @Body() dto: ScheduleExitInterviewDto,
  ) {
    return this.offboardingService.scheduleExitInterview(id, dto);
  }

  @Get('cases/:id/exit-interview')
  getExitInterview(@Param('id') id: string) {
    return this.offboardingService.getExitInterview(id);
  }

  @Patch('cases/:id/exit-interview/submit')
  submitExitInterview(
    @Param('id') id: string,
    @Body() dto: SubmitExitInterviewDto,
  ) {
    return this.offboardingService.submitExitInterview(id, dto);
  }

  @Get('exit-interviews')
  getAllExitInterviews() {
    return this.offboardingService.getAllExitInterviews();
  }

  // -----------------------------------------
  // 3.5 Access
  // -----------------------------------------

  @Post('cases/:id/revoke-access')
  revokeAccess(@Param('id') id: string) {
    return this.offboardingService.revokeAccess(id);
  }

  @Get('cases/:id/access-status')
  getAccessStatus(@Param('id') id: string) {
    return this.offboardingService.getAccessStatus(id);
  }

  @Patch('cases/:id/access/:system/revoke')
  revokeSpecificSystem(
    @Param('id') id: string,
    @Param('system') system: string,
    @Body() dto: any,
  ) {
    return this.offboardingService.revokeSpecificSystem(id, system, dto);
  }

  // -----------------------------------------
  // 3.6 Final Settlement
  // -----------------------------------------

  @Post('cases/:id/settlement/calculate')
  calculateFinalSettlement(@Param('id') id: string) {
    return this.offboardingService.calculateFinalSettlement(id);
  }

  @Get('cases/:id/settlement')
  getSettlement(@Param('id') id: string) {
    return this.offboardingService.getSettlement(id);
  }

  @Patch('cases/:id/settlement/approve')
  approveSettlement(
    @Param('id') id: string,
    @Body() dto: FinalSettlementDto,
  ) {
    return this.offboardingService.approveSettlement(id, dto);
  }

  @Post('cases/:id/settlement/trigger-payroll')
  triggerPayroll(@Param('id') id: string) {
    return this.offboardingService.triggerPayroll(id);
  }

  // -----------------------------------------
  // 3.7 Assets
  // -----------------------------------------

  @Get('cases/:id/assets')
  getAssets(@Param('id') id: string) {
    return this.offboardingService.getAssets(id);
  }

  @Patch('assets/:assetId/return')
  returnAsset(@Param('assetId') assetId: string) {
    return this.offboardingService.returnAsset(assetId);
  }

  @Post('assets/:assetId/damage-report')
  reportAssetDamage(@Param('assetId') assetId: string, @Body() dto: any) {
    return this.offboardingService.reportAssetDamage(assetId, dto);
  }
}