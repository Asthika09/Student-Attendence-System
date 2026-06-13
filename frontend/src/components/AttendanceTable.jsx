import React from 'react';

const AttendanceTable = ({ students, attendanceMap, onStatusChange }) => {
  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Student ID</th>
            <th>Name</th>
            <th>Department</th>
            <th>Semester</th>
            <th style={{ textAlign: 'center' }}>Mark Status</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => {
            const currentStatus = attendanceMap[student.studentId] || 'Unmarked';
            return (
              <tr key={student.studentId}>
                <td>{student.studentId}</td>
                <td>{student.name}</td>
                <td>{student.department}</td>
                <td>{student.semester}</td>
                <td>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className={`btn ${currentStatus === 'Present' ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                      onClick={() => onStatusChange(student.studentId, 'Present')}
                    >
                      Present
                    </button>
                    <button
                      type="button"
                      className={`btn ${currentStatus === 'Absent' ? 'btn-danger' : 'btn-secondary'}`}
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                      onClick={() => onStatusChange(student.studentId, 'Absent')}
                    >
                      Absent
                    </button>
                    <button
                      type="button"
                      className={`btn ${currentStatus === 'Late' ? 'btn-primary' : 'btn-secondary'}`}
                      style={{
                        padding: '0.35rem 0.75rem',
                        fontSize: '0.85rem',
                        backgroundColor: currentStatus === 'Late' ? '#f1c40f' : '#7f8c8d',
                        color: 'white',
                      }}
                      onClick={() => onStatusChange(student.studentId, 'Late')}
                    >
                      Late
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default AttendanceTable;