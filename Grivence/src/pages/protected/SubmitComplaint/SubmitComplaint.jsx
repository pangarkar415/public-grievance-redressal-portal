import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { useTranslation } from "react-i18next";
import CategorySelector from "../../../components/CategorySelector/CategorySelector";
import "./SubmitComplaint.css";
import { API, API_BASE } from "../../../config/api";

const SubmitComplaint = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const editComplaint = location.state?.editComplaint || null;
  const isEditMode = Boolean(editComplaint?._id);

  const [departments, setDepartments] = useState([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [departmentsError, setDepartmentsError] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    area: "",
  });
  const [attachment, setAttachment] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState(null);
  const [errors, setErrors] = useState({});
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);


  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchDepts = async () => {
      setDepartmentsLoading(true);
      setDepartmentsError(null);
      try {
        const res = await axios.get(`${API}/posts/departments`);
        const list = Array.isArray(res.data) ? res.data : [];
        setDepartments(list);
      } catch (err) {
        console.error("Error fetching departments", err);
        setDepartmentsError("Could not load categories. Please refresh the page.");
      } finally {
        setDepartmentsLoading(false);
      }
    };
    fetchDepts();
  }, []);

  useEffect(() => {
    if (isEditMode && editComplaint && !departmentsLoading) {
      setFormData({
        title: editComplaint.title || "",
        description: editComplaint.description || "",
        category: editComplaint.departmentId != null ? String(editComplaint.departmentId) : "",
        area: editComplaint.location?.area || "",
      });
      if (editComplaint.attachmentUrl) {
        setExistingImageUrl(editComplaint.attachmentUrl);
      }
    }
  }, [isEditMode, editComplaint, departmentsLoading]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.trim().length < 5) {
      newErrors.title = "Title must be at least 5 characters";
    } else if (formData.title.trim().length > 100) {
      newErrors.title = "Title must not exceed 100 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.trim().length < 20) {
      newErrors.description = "Description must be at least 20 characters";
    } else if (formData.description.trim().length > 1000) {
      newErrors.description = "Description must not exceed 1000 characters";
    }

    if (!formData.category) {
      newErrors.category = "Please select a category";
    }

    if (!formData.area.trim()) {
      newErrors.area = "Area / Location is required";
    } else if (formData.area.trim().length > 150) {
      newErrors.area = "Area must not exceed 150 characters";
    }

    if (attachment && attachment.size > 5 * 1024 * 1024) {
      newErrors.attachment = "File size must not exceed 5MB";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (!token) {
      setErrors({ submit: "Please log in again to submit a complaint." });
      return;
    }

    setIsSubmitting(true);
    setErrors((prev) => ({ ...prev, submit: undefined }));
    try {
      let attachmentUrl = existingImageUrl || null;
      if (attachment) {
        const formDataUpload = new FormData();
        formDataUpload.append("attachment", attachment);
        const uploadRes = await axios.post(`${API}/upload/image`, formDataUpload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        attachmentUrl = uploadRes.data?.url || null;
      } else if (isEditMode && !attachment) {
        attachmentUrl = existingImageUrl || null;
      }

      //  REMOVE parseInt logic
// const departmentId = formData.category ? parseInt(formData.category, 10) : null;

if (isEditMode && editComplaint?._id) {
  await axios.put(
    `${API}/posts/update/${editComplaint._id}`,
    {
      title: formData.title.trim(),
      description: formData.description.trim(),
      category: formData.category,   //  SEND CATEGORY
      area: formData.area.trim(),
      attachmentUrl,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );
} else {
  await axios.post(
    `${API}/posts/create`,
    {
      title: formData.title.trim(),
      description: formData.description.trim(),
      category: formData.category,   //  SEND CATEGORY
      area: formData.area.trim(),
      status: "PENDING",
      attachmentUrl,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );
}
      
      setIsSuccess(true);
    } catch (err) {
      console.error("Error submitting complaint", err);
      const serverMsg = err.response?.data?.message;
      const isUpload = err.config?.url?.includes("/upload/");
      const fallback = isUpload ? "File upload failed. Try without attachment or use a smaller image/PDF." : isEditMode ? "Failed to update complaint. Please try again." : "Failed to submit complaint. Please try again.";
      setErrors({ submit: serverMsg || err.message || fallback });
    } finally {
      setIsSubmitting(false);
    }
  };

  const acceptFile = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, attachment: "File size must not exceed 5MB" }));
      return;
    }
    setAttachment(file);
    setErrors((prev) => ({ ...prev, attachment: undefined }));
  };

  const handleFileChange = (e) => {
    acceptFile(e.target.files?.[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    acceptFile(e.dataTransfer.files?.[0]);
  };

  const handleReset = () => {
    setFormData({ title: "", description: "", category: "", area: "" });
    setAttachment(null);
    setExistingImageUrl(null);
    setErrors({});
    setIsSuccess(false);
    if (isEditMode) {
      navigate("/lodge-complaint", { replace: true, state: {} });
    }
  };

  if (isSuccess) {
    return (
      <div className="submit-complaint-page">
        <div className="submit-complaint-success">
          <div className="success-icon">✓</div>
          <h2>{isEditMode ? t("complaint.update_success_title") : t("complaint.success_title")}</h2>
          <p>{isEditMode ? t("complaint.update_success_msg") : t("complaint.success_msg")}</p>
          <div className="success-actions">
            <button type="button" onClick={handleReset} className="btn-primary">
              {isEditMode ? t("complaint.edit_another") : t("complaint.submit_another")}
            </button>
            <Link to="/dashboard" className="btn-secondary" onClick={() => navigate("/dashboard", { replace: true, state: {} })}>
              {t("complaint.go_dashboard")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
  <div className="submit-complaint-page">


    <div className="submit-complaint-inner">
        <div className="complaint-header">
          <button
            type="button"
            className="back-link"
            onClick={() => navigate("/dashboard")}
          >
            {t("complaint.back")}
          </button>
          <h1>{isEditMode ? t("complaint.edit_title") : t("complaint.submit_title")}</h1>
          <p className="complaint-subtitle">
            {isEditMode ? t("complaint.edit_subtitle") : t("complaint.subtitle")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="complaint-form-card">
          {errors.submit && (
            <div className="form-error-banner">{errors.submit}</div>
          )}

          <div className="form-group">
            <label htmlFor="title">{t("complaint.title_label")}</label>
            <input
              type="text"
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder={t("complaint.title_placeholder")}
              className={errors.title ? "input-error" : ""}
              maxLength={100}
            />
            <div className="field-meta">
              {errors.title && <span className="error-text">{errors.title}</span>}
              <span className="char-count">{formData.title.length}/100</span>
            </div>
          </div>

          <div className="form-group">
            <label>{t("complaint.category_label")}</label>
            {departmentsLoading ? (
              <p className="category-loading">{t("complaint.loading_categories")}</p>
            ) : (
              <CategorySelector
                selectedCategory={formData.category ? String(formData.category) : ""}
                onCategorySelect={(id) =>
  setFormData({
    ...formData,
    category: id  //  FIX
  })
}
                error={departmentsError || errors.category}
                categories={departments.map((d) => ({
                  id: String(d.departmentId ?? d.department_id),
                  name: d.departmentName ?? d.department_name ?? "—",
                  description: d.description || "",
                  icon: d.icon || "MoreHorizontal",
                  colorClass: d.colorClass || "",
                }))}
              />
            )}
          </div>

          <div className="form-group">
            <label htmlFor="location">{t("complaint.location_label")}</label>
            <input
              type="text"
              id="location"
              value={formData.area}
              onChange={(e) => setFormData({ ...formData, area: e.target.value })}
              placeholder={t("complaint.location_placeholder")}
              className={errors.area ? "input-error" : ""}
              maxLength={150}
            />
            <div className="field-meta">
              {errors.area && <span className="error-text">{errors.area}</span>}
              <span className="char-count">{formData.area.length}/150</span>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">{t("complaint.description_label")}</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder={t("complaint.description_placeholder")}
              rows={6}
              className={errors.description ? "input-error" : ""}
              maxLength={1000}
            />
            <div className="field-meta">
              {errors.description && <span className="error-text">{errors.description}</span>}
              <span className="char-count">{formData.description.length}/1000</span>
            </div>
          </div>

          <div className="form-group">
            <label>{t("complaint.attachment_label")}</label>
            {existingImageUrl && !attachment && (
              <div className="existing-image-preview">
                <span className="existing-image-label">Current image:</span>
                <img src={existingImageUrl.startsWith("http") ? existingImageUrl : `${API_BASE}${existingImageUrl.startsWith("/") ? "" : "/"}${existingImageUrl}`} alt="Current" className="existing-image-thumb" />
                <button type="button" onClick={() => setExistingImageUrl(null)} className="file-remove">Remove</button>
              </div>
            )}
            <div
              className={`file-upload-zone${isDragging ? " file-upload-zone-dragging" : ""}`}
              onDragOver={handleDragOver}
              onDragEnter={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                type="file"
                id="attachment"
                onChange={handleFileChange}
                accept="image/*,.pdf,.doc,.docx"
                className="file-input-hidden"
              />
              <label htmlFor="attachment" className="file-upload-label">
                <span className="file-upload-icon">↑</span>
                <span>{isEditMode ? "Click to replace image or add new" : "Click to upload or drag and drop"}</span>
                <span className="file-upload-hint">{t("complaint.file_hint")}</span>
              </label>
              {attachment && (
                <div className="file-selected">
                  <span>{attachment.name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    className="file-remove"
                    aria-label="Remove file"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
            {errors.attachment && <span className="error-text">{errors.attachment}</span>}
          </div>

          <div className="form-actions">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-submit"
            >
              {isSubmitting
                ? isEditMode ? t("complaint.updating") : t("complaint.submitting")
                : isEditMode ? t("complaint.update_btn") : t("complaint.submit_btn")}
            </button>
            <button type="button" onClick={handleReset} className="btn-reset">
              {isEditMode ? t("complaint.cancel_btn") : t("complaint.reset_btn")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitComplaint;
