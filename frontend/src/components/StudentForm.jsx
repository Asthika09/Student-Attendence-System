import React, { useState, useEffect } from 'react';

const StudentForm = ({ currentStudent, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    studentId: '',
    name: '',
    email: '',
    department: '',
    semester: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentStudent) {
      setFormData(currentStudent);
    } else {
      setFormData({
        studentId: '',
        name: '',
        email: '',
        department: '',
        semester: '',
      });
    }
  }, [currentStudent]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !formData.studentId ||
      !formData.name ||
      !formData.email ||
      !formData.department ||
      !formData.semester
    ) {
      setError('Please provide all the fields.');
      return;
    }
    setError('');
    onSave(formData);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2 className="mb-4">{currentStudent ? 'Edit Student Details' : 'Add New Student'}</h2>
        {error && <div className="alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Student Academic ID</label>
            <input
              type="text"
              name="studentId"
              className="form-control"
              value={formData.studentId}
              onChange={handleChange}
              disabled={!!currentStudent}
              placeholder="e.g. STU101"
            />
          </div>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              className="form-control"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. John Doe"
            />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              className="form-control"
              value={formData.email}
              onChange={handleChange}
              placeholder="e.g. student@university.edu"
            />
          </div>
          <div className="form-group">
            <label>Department</label>
            <input
              type="text"
              name="department"
              className="form-control"
              value={formData.department}
              onChange={handleChange}
              placeholder="e.g. Computer Science"
            />
          </div>
          <div className="form-group">
            <label>Semester</label>
            <select
              name="semester"
              className="form-control"
              value={formData.semester}
              onChange={handleChange}
            >
              <option value="">Select Semester</option>
              <option value="Semester 1">Semester 1</option>
              <option value="Semester 2">Semester 2</option>
              <option value="Semester 3">Semester 3</option>
              <option value="Semester 4">Semester 4</option>
              <option value="Semester 5">Semester 5</option>
              <option value="Semester 6">Semester 6</option>
              <option value="Semester 7">Semester 7</option>
              <option value="Semester 8">Semester 8</option>
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1.5rem' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentForm;