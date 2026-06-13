import React, { useState, useEffect } from 'react';
import API from '../services/api';
import StudentForm from '../components/StudentForm';

const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (department) params.department = department;
      if (semester) params.semester = semester;

      const response = await API.get('/students', { params });
      setStudents(response.data);
    } catch (err) {
      setError('Could not retrieve students registry data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [search, department, semester]);

  const handleCreateOrUpdate = async (formData) => {
    try {
      if (selectedStudent) {
        // Edit Action
        await API.put(`/students/${selectedStudent._id}`, formData);
      } else {
        // Create Action
        await API.post('/students', formData);
      }
      setShowModal(false);
      setSelectedStudent(null);
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failure updating student registry records.');
    }
  };

  const handleDelete = async (student) => {
    if (window.confirm(`Are you sure you want to remove student: ${student.name}?`)) {
      try {
        await API.delete(`/students/${student._id}`);
        fetchStudents();
      } catch (err) {
        setError('Error deleting target student profile.');
      }
    }
  };

  const openEditModal = (student) => {
    setSelectedStudent(student);
    setShowModal(true);
  };

  const openCreateModal = () => {
    setSelectedStudent(null);
    setShowModal(true);
  };

  return (
    <div className="page-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} className="mb-4">
        <h2>Students Registry</h2>
        <button onClick={openCreateModal} className="btn btn-primary">
          Add New Student
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="flex-row mb-4">
        <input
          type="text"
          className="form-control"
          placeholder="Search by ID, name, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 2 }}
        />
        <input
          type="text"
          className="form-control"
          placeholder="Filter Department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          style={{ flex: 1 }}
        />
        <select
          className="form-control"
          value={semester}
          onChange={(e) => setSemester(e.target.value)}
          style={{ flex: 1 }}
        >
          <option value="">All Semesters</option>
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

      {loading ? (
        <div>Loading student directory listings...</div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Academic ID</th>
                <th>Full Name</th>
                <th>Email Address</th>
                <th>Department</th>
                <th>Semester</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length > 0 ? (
                students.map((student) => (
                  <tr key={student._id}>
                    <td>{student.studentId}</td>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.department}</td>
                    <td>{student.semester}</td>
                    <td style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                      <button onClick={() => openEditModal(student)} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}>
                        Edit
                      </button>
                      <button onClick={() => handleDelete(student)} className="btn btn-danger" style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center' }}>
                    No students currently matched search requirements.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <StudentForm
          currentStudent={selectedStudent}
          onSave={handleCreateOrUpdate}
          onClose={() => {
            setShowModal(false);
            setSelectedStudent(null);
          }}
        />
      )}
    </div>
  );
};

export default StudentsPage;