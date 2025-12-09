"use client";

import { useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";

export default function CreateApplicationPage() {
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

    try {
      // 1️⃣ Create the application first
      const applicationResponse = await axiosInstance.post("/recruitment/applications", {
        candidateId,
        requisitionId,
      });
      const applicationId = applicationResponse.data._id;
      console.log("Application created:", applicationResponse.data);

      // 2️⃣ Upload documents
      for (let i = 0; i < documents.length; i++) {
        const { file, type } = documents[i];

        if (!documentTypes.includes(type)) {
          throw new Error(`Invalid document type: ${type}`);
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", type); // matches backend enum
        formData.append("ownerId", ownerId); // <-- use the new ownerId field
        formData.append("uploadedAt", new Date().toISOString());

        const docResponse = await axiosInstance.post("/onboarding/documents", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        console.log("Document uploaded:", docResponse.data);
      }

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

        <button type="submit" disabled={loading} style={{ padding: "10px", background: "#007bff", color: "#fff", border: "none" }}>
          {loading ? "Submitting..." : "Submit Application"}
        </button>
      </form>
    </div>
  );
}
