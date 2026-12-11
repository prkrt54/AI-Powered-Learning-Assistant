
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  Search,
  Plus,
  Clock,
  Trash2,
  ClipboardList,
} from "lucide-react";
import api from "../../services/api";
import "./Documents.css";

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [documentToDelete, setDocumentToDelete] = useState(null);
  const [deletingDocument, setDeletingDocument] = useState(false);

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const fetchDocuments = async () => {
    try {
      const response = await api.get("/documents");
      setDocuments(response.data.documents || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setError("");

    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      setSelectedFile(null);
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a PDF file first.");
      return;
    }

    const formData = new FormData();
    formData.append("document", selectedFile);

    setUploading(true);
    setError("");

    try {
      await api.post("/documents/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      await fetchDocuments();

      setSelectedFile(null);
      setIsUploadModalOpen(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setError(err.response?.data?.message || "Document upload failed");
    } finally {
      setUploading(false);
    }
  };

  // Delete Document
  const handleDeleteDocument = async () => {
    if (!documentToDelete) return;

    setDeletingDocument(true);
    setError("");

    try {
      await api.delete(`/documents/${documentToDelete._id}`);

      setDocuments((prevDocuments) =>
        prevDocuments.filter(
          (doc) => doc._id !== documentToDelete._id,
        ),
      );

      setDocumentToDelete(null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete document.",
      );
    } finally {
      setDeletingDocument(false);
    }
  };

  const filteredDocuments = documents.filter((document) =>
    (document.title || document.originalName || "")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const formatFileSize = (bytes) => {
    if (!bytes) return "PDF Document";
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  return (
    <div className="documents-page">

      {/* Delete Document Confirmation Modal */}
      {documentToDelete && (
        <div className="delete-document-overlay">
          <div className="delete-document-modal">
            <div className="delete-document-icon">
              <Trash2 size={25} />
            </div>

            <h2>Delete Document?</h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>
                {documentToDelete.title ||
                  documentToDelete.originalName}
              </strong>
              ? This will also remove its associated chats and quizzes.
            </p>

            <div className="delete-document-actions">
              <button
                className="delete-document-cancel"
                onClick={() => setDocumentToDelete(null)}
                disabled={deletingDocument}
              >
                Cancel
              </button>

              <button
                className="delete-document-confirm"
                onClick={handleDeleteDocument}
                disabled={deletingDocument}
              >
                {deletingDocument ? "Deleting..." : "Delete Document"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div className="upload-modal-overlay">
          <div className="upload-modal">
            <h2>Upload New Document</h2>
            <p>Choose a PDF document to add to your learning library.</p>

            <div
              className="upload-dropzone"
              onClick={() => fileInputRef.current.click()}
            >
              {selectedFile ? (
                <>
                  <FileText size={42} />
                  <h3>{selectedFile.name}</h3>
                  <p>{(selectedFile.size / 1024).toFixed(1)} KB</p>
                  <span>PDF selected successfully</span>
                </>
              ) : (
                <>
                  <FileText size={38} />
                  <h3>Choose a PDF file</h3>
                  <p>Click here to browse files from your device</p>
                  <span>PDF files only</span>
                </>
              )}
            </div>

            <div className="upload-modal-actions">
              <button
                className="modal-cancel"
                onClick={() => setIsUploadModalOpen(false)}
              >
                Cancel
              </button>

              <button
                className="modal-upload"
                onClick={handleUpload}
                disabled={uploading}
              >
                {uploading ? "Uploading..." : "Choose & Upload"}
              </button>
            </div>

            <button
              className="modal-close"
              onClick={() => setIsUploadModalOpen(false)}
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="documents-heading">
        <div>
          <h1>My Documents</h1>
          <p>Manage and organize your learning materials.</p>
        </div>

        <button
          className="upload-button"
          onClick={() => setIsUploadModalOpen(true)}
          disabled={uploading}
        >
          <Plus size={18} />
          {uploading ? "Uploading..." : "Upload Document"}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          hidden
          onChange={handleFileSelect}
        />
      </div>

      {error && <p className="documents-error">{error}</p>}

      <div className="documents-search">
        <Search size={19} />
        <input
          type="text"
          placeholder="Search documents..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <p>Loading documents...</p>
      ) : filteredDocuments.length === 0 ? (
        <div className="documents-empty">
          <FileText size={42} />
          <h3>No documents found</h3>
          <p>Upload your first PDF to start learning.</p>
        </div>
      ) : (
        <div className="documents-grid">
          {filteredDocuments.map((document) => (
            <div
              className="document-card"
              key={document._id}
              onClick={() => navigate(`/documents/${document._id}`)}
              style={{ cursor: "pointer" }}
            >
              <div className="document-card-top">
                <div className="document-icon">
                  <FileText size={23} />
                </div>

                <button
                  className="document-delete"
                  title="Delete document"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDocumentToDelete(document);
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <h3>{document.title || document.originalName}</h3>

              <p className="document-size">
                {formatFileSize(document.fileSize)}
              </p>

              <div className="document-badges">
                <span>
                  <ClipboardList size={13} />
                  {document.quizCount || 0} Quizzes
                </span>
              </div>

              <div className="document-date">
                <Clock size={13} />
                <span>
                  Uploaded{" "}
                  {document.createdAt
                    ? new Date(document.createdAt).toLocaleDateString()
                    : "recently"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Documents;
