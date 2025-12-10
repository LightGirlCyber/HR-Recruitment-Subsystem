"use client";

import { useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";

export default function CreateApplicationPage() {

  //conset box

  const [consents, setConsents] = useState({
  dataProcessing: false,
  backgroundCheck: false,
  });

  // Form state
  const [candidateId, setCandidateId] = useState("");
  const [requisitionId, setRequisitionId] = useState("");
  const [ownerId, setOwnerId] = useState(""); // <-- new required field
  const [documents, setDocuments] = useState<{ file: File; type: string }[]>([]);
  const [loading, setLoading] = useState(false);

  // Enum options
  const documentTypes = ["cv"];

  // Handle adding a file
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    if (e.target.files && e.target.files[0]) {
      setDocuments((prev) => [...prev, { file: e.target.files![0], type }]);
    }
  };

  // Remove a selected file
  const removeFile = (index: number) => {
    setDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!candidateId || !requisitionId || !ownerId || documents.length === 0) {
      alert("Please fill all fields and upload at least one document.");
      return;
    }

    setLoading(true);

     if (!consents.dataProcessing || !consents.backgroundCheck) {
    alert('Please provide all required consents');
    return;
  }

    try {
      //  Create the application first
      const applicationResponse = await axiosInstance.post("/recruitment/applications", {
        candidateId,
        requisitionId,
      });
      const applicationId = applicationResponse.data._id;
      console.log("Application created:", applicationResponse.data);

     const documentData = {
      candidateId: candidateId,
      applicationId: applicationResponse.data._id, // Get from application response
      filePath: "/uploads/resume.pdf", // Path where file is stored
      type: "cv", // Document 
      uploadedAt: new Date(),
    };

    const applicationData = {
    ...documentData,
    consents: {
      dataProcessing: consents.dataProcessing,
      backgroundCheck: consents.backgroundCheck,
      timestamp: new Date().toISOString(),
    }
  };

    await axiosInstance.post('/onboarding/documents', applicationData);
    

      alert("Application and documents submitted successfully!");

      // Reset form
      setCandidateId("");
      setRequisitionId("");
      setOwnerId("");
      setDocuments([]);
    } catch (error: any) {
      console.error("Error submitting application:", error);
      alert(error.response?.data?.message || error.message || "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "30px", maxWidth: "500px" }}>
      <h1>Create Job Application</h1>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <input
          type="text"
          placeholder="Candidate ID"
          value={candidateId}
          onChange={(e) => setCandidateId(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Job Requisition ID"
          value={requisitionId}
          onChange={(e) => setRequisitionId(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Owner ID"
          value={ownerId}
          onChange={(e) => setOwnerId(e.target.value)}
          required
        />

        <h3>Upload Documents</h3>
        {documentTypes.map((type) => (
          <div key={type} style={{ marginBottom: "10px" }}>
            <label>
              {type.toUpperCase()}:
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => handleFileChange(e, type)}
              />
            </label>
          </div>
        ))}

        {documents.length > 0 && (
          <div>
            <h4>Selected Documents:</h4>
            <ul>
              {documents.map((doc, i) => (
                <li key={i}>
                  {doc.type.toUpperCase()}: {doc.file.name}{" "}
                  <button type="button" onClick={() => removeFile(i)}>Remove</button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div style={{ 
  border: '1px solid #374151', 
  padding: '20px', 
  borderRadius: '8px', 
  backgroundColor: '#1f2937',
  marginTop: '20px',
  marginBottom: '20px' 
}}>
  <h3 style={{ 
    marginBottom: '16px', 
    fontSize: '18px', 
    fontWeight: '600',
    color: '#f3f4f6'
  }}>
    Consent & Authorization
  </h3>
  
  <div style={{ marginBottom: '12px' }}>
    <label style={{ 
      display: 'flex', 
      alignItems: 'start', 
      gap: '10px', 
      cursor: 'pointer' 
    }}>
      <input
        type="checkbox"
        checked={consents.dataProcessing}
        onChange={(e) => setConsents({ ...consents, dataProcessing: e.target.checked })}
        required
        style={{ 
          marginTop: '4px', 
          cursor: 'pointer',
          accentColor: '#3b82f6'
        }}
      />
      <span style={{ 
        fontSize: '14px', 
        lineHeight: '1.5',
        color: '#d1d5db'
      }}>
        I consent to the processing of my personal data for recruitment purposes in accordance with applicable privacy laws. *
      </span>
    </label>
  </div>

  <div>
    <label style={{ 
      display: 'flex', 
      alignItems: 'start', 
      gap: '10px', 
      cursor: 'pointer' 
    }}>
      <input
        type="checkbox"
        checked={consents.backgroundCheck}
        onChange={(e) => setConsents({ ...consents, backgroundCheck: e.target.checked })}
        required
        style={{ 
          marginTop: '4px', 
          cursor: 'pointer',
          accentColor: '#3b82f6'
        }}
      />
      <span style={{ 
        fontSize: '14px', 
        lineHeight: '1.5',
        color: '#d1d5db'
      }}>
        I authorize the company to conduct background checks as part of the hiring process. *
      </span>
    </label>
  </div>

  <p style={{ 
    fontSize: '12px', 
    color: '#9ca3af', 
    marginTop: '12px' 
  }}>
    * Required fields
  </p>
</div>


        <button type="submit" disabled={loading} style={{ padding: "10px", background: "#007bff", color: "#fff", border: "none" }}>
          {loading ? "Submitting..." : "Submit Application"}
        </button>

       
     
      </form>
    </div>
  );
}
