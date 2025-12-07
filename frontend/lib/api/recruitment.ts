import { fetchAPI } from './client';

//base fetch API route based on controller routes
// Template APIs
export async function getAllTemplates() {
  return fetchAPI('/recruitment/templates');
}

export async function getTemplateById(id: string) {
  return fetchAPI(`/recruitment/templates/${id}`);
}

export async function createTemplate(data: any) {
  return fetchAPI('/recruitment/templates', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateTemplate(id: string, data: any) {
  return fetchAPI(`/recruitment/templates/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteTemplate(id: string) {
  return fetchAPI(`/recruitment/templates/${id}`, {
    method: 'DELETE',
  });
}

// Requisition APIs
export async function getAllRequisitions() {
  return fetchAPI('/recruitment/requisitions');
}

export async function getRequisitionById(id: string) {
  return fetchAPI(`/recruitment/requisitions/${id}`);
}

export async function createRequisition(templateId: string, data: any) {
  return fetchAPI(`/recruitment/requisitions/${templateId}`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateRequisition(id: string, data: any) {
  return fetchAPI(`/recruitment/requisitions/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteRequisition(id: string) {
  return fetchAPI(`/recruitment/requisitions/${id}`, {
    method: 'DELETE',
  });
}

// Application APIs
export async function getAllApplications() {
  return fetchAPI('/recruitment/applications');
}

export async function getApplicationById(id: string) {
  return fetchAPI(`/recruitment/applications/${id}`);
}

export async function createApplication(data: any) {
  return fetchAPI('/recruitment/applications', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateApplication(id: string, data: any) {
  return fetchAPI(`/recruitment/applications/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}