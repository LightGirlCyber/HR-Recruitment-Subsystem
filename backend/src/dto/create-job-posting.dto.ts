import { ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { CreateJobTemplateDto } from "./create-job-template.dto";
import { CreateJobRequisitionDto } from "./create-job-requisition.dto";

// create-job-posting.dto.ts (COMBINED - HR fills both at same time)
export class CreateJobPostingDto {
  // Template details (standardized job description)
  @ValidateNested()
  @Type(() => CreateJobTemplateDto)
  template: CreateJobTemplateDto;

  // Requisition details (specific posting info)
  @ValidateNested()
  @Type(() => CreateJobRequisitionDto)
  requisition: CreateJobRequisitionDto;
}