import React, { useEffect, useState } from "react";
import axios from "axios";
import "./explore.css";
import { API } from "../../../config/api";

const Explore = () => {
  const [posts, setPosts] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters, setFilters] = useState({
    status: "",
    departmentId: "",
  });

  const token = localStorage.getItem("token");

  const fetchDepartments = async () => {
    try {
      const res = await axios.get(`${API}/posts/departments`);
      setDepartments(res.data);
    } catch (err) {
      console.error("Error fetching departments", err);
    }
  };

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/posts/explore`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPosts(res.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching posts", err);
      setError("Failed to load complaints. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const applyFilters = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (filters.status) queryParams.append("status", filters.status);
      if (filters.departmentId) queryParams.append("departmentId", filters.departmentId);
      const res = await axios.get(`${API}/posts/explore?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPosts(res.data);
      setShowFilterModal(false);
    } catch (err) {
      console.error("Error applying filters", err);
      setError("Failed to apply filters. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setFilters({ status: "", departmentId: "" });
    fetchPosts();
    setShowFilterModal(false);
  };

  const openPostDetails = (post) => setSelectedPost(post);
  const closePostDetails = () => setSelectedPost(null);

  if (loading && posts.length === 0) {
    return (
      <div className="explore-container">
        <h2>Explore Complaints</h2>
        <div className="loading-spinner"></div>
        <p style={{ textAlign: "center", color: "#cccccc" }}>Loading complaints...</p>
      </div>
    );
  }

  if (error && posts.length === 0) {
    return (
      <div className="explore-container">
        <h2>Explore Complaints</h2>
        <div className="no-posts-message">
          <p>{error}</p>
          <button onClick={fetchPosts} className="filter-button" style={{ marginTop: "1rem" }}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="explore-container">
      <div className="explore-header">
        <h2>Explore Complaints</h2>
        <button className="filter-button" onClick={() => setShowFilterModal(true)}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          Filter
        </button>
      </div>

      {posts.length === 0 ? (
        <div className="no-posts-message">
          <p>No complaints found. Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="post-cards">
          {posts.map((post) => (
            <div className="post-card" key={post._id} onClick={() => openPostDetails(post)}>
              <h3>{post.title}</h3>
              <p><strong>Department:</strong> {post.department?.departmentName || "—"}</p>
              <p><strong>Status:</strong> {post.status}</p>
              <p className="post-description-preview">{post.description?.slice(0, 80)}{post.description?.length > 80 ? "…" : ""}</p>
            </div>
          ))}
        </div>
      )}

      {selectedPost && (
        <div className="post-modal" onClick={closePostDetails}>
          <div className="post-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="post-modal-header">
              <h2>{selectedPost.title}</h2>
              <button className="close-button" onClick={closePostDetails}>&times;</button>
            </div>
            <div className="post-detail">
              <h3>Description</h3>
              <p>{selectedPost.description}</p>
            </div>
            <div className="post-detail">
              <h3>Department</h3>
              <p>{selectedPost.department?.departmentName || "—"}</p>
            </div>
            <div className="post-detail">
              <h3>Status</h3>
              <p>{selectedPost.status}</p>
            </div>
            {selectedPost.user && (
              <div className="post-detail">
                <h3>Submitted by</h3>
                <p>{selectedPost.user.fullName} ({selectedPost.user.email})</p>
              </div>
            )}
          </div>
        </div>
      )}

      {showFilterModal && (
        <div className="filter-modal" onClick={() => setShowFilterModal(false)}>
          <div className="filter-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="filter-modal-header">
              <h2>Filter Complaints</h2>
              <button className="close-button" onClick={() => setShowFilterModal(false)}>&times;</button>
            </div>
            <div className="filter-form">
              <div className="filter-form-group">
                <label htmlFor="status">Status</label>
                <select id="status" name="status" value={filters.status} onChange={handleFilterChange}>
                  <option value="">Any</option>
                  <option value="PENDING">PENDING</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="RESOLVED">RESOLVED</option>
                </select>
              </div>
              <div className="filter-form-group">
                <label htmlFor="departmentId">Department</label>
                <select id="departmentId" name="departmentId" value={filters.departmentId} onChange={handleFilterChange}>
                  <option value="">Any</option>
                  {departments.map((d) => (
                    <option key={d.departmentId} value={d.departmentId}>{d.departmentName}</option>
                  ))}
                </select>
              </div>
              <div className="filter-actions">
                <button className="reset-filter" onClick={resetFilters}>Reset</button>
                <button className="apply-filter" onClick={applyFilters}>Apply</button>
                <button className="close-filter" onClick={() => setShowFilterModal(false)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Explore;
