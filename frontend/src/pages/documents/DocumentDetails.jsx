
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  FileText,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import api from "../../services/api";
import "./DocumentDetails.css";

const DocumentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("content");

  useEffect(() => {
    const fetchDocument = async () => {
      try {
        const response = await api.get(`/documents/${id}`);
        setDocument(response.data.document);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load document"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDocument();
  }, [id]);

  if (loading) {
    return (
      <div className="document-loading">
        <LoaderCircle size={28} className="loading-spinner" />
        <p>Loading your document...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="document-error">
        <p>{error}</p>
        <button onClick={() => navigate("/documents")}>
          Back to Documents
        </button>
      </div>
    );
  }

  if (!document) {
    return <p>Document not found.</p>;
  }

  return (
    <div className="document-details-page">

      {/* Document Header */}
      <div className="document-workspace-header">

        <button
          className="back-documents-btn"
          onClick={() => navigate("/documents")}
        >
          <ArrowLeft size={16} />
          <span>Back to Documents</span>
        </button>

        <div className="document-heading">
          <div className="document-title-icon">
            <FileText size={25} />
          </div>

          <div className="document-title-content">
            <h1>{document.title}</h1>
            <p>Read and learn from your document</p>
          </div>
        </div>

        {/* Document Information */}
        <div className="document-info">

          <div className="document-info-item">
            <FileText size={17} />
            <span title={document.originalName}>
              {document.originalName}
            </span>
          </div>

          <div className="document-info-item">
            <span>{document.pageCount} Pages</span>
          </div>

          <div className="document-status">
            <CheckCircle2 size={16} />
            <span>{document.processingStatus}</span>
          </div>

        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="document-tabs">

        <button
          className={activeTab === "content" ? "active" : ""}
          onClick={() => setActiveTab("content")}
        >
          <FileText size={15} />
          Content
        </button>

        <button
          className={activeTab === "chat" ? "active" : ""}
          onClick={() => setActiveTab("chat")}
        >
          AI Chat
        </button>

        <button
          className={activeTab === "summary" ? "active" : ""}
          onClick={() => setActiveTab("summary")}
        >
          AI Summary
        </button>

        <button
          className={activeTab === "explanation" ? "active" : ""}
          onClick={() => setActiveTab("explanation")}
        >
          Topic Explanation
        </button>

      </div>

      {/* PDF Reader */}
      <div className="pdf-reader">
        <iframe
          src={`${document.fileUrl}#toolbar=1&navpanes=0`}
          title={document.title}
          width="100%"
          height="700px"
        />
      </div>

    </div>
  );
};

export default DocumentDetails;
