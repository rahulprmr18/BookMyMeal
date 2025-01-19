import React, { useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';

function UserForm({ onClose, onFormData, initialData }) {
  const departments = [
    'HR',
    'Human Resources',
    'Software Development',
    'Information Technology',
    'Cybersecurity',
    'Data Science',
    'Cloud Computing',
    'Web Development',
    'Network Administration',
    'Database Management',
    'UX/UI Design',
    'Quality Assurance',
  ];

  const validationSchema = Yup.object({
    id: Yup.string()
      .matches(/(EMP|INT)_\d{3}/, "ID should be in the form of 'EMP_100' for employee and 'INT_100'.")
      .required('ID is required'),
    firstName: Yup.string()
      .matches(/^[aA-zZ\s]+$/, 'First Name should only contain alphabetic characters')
      .required('First Name is required'),
    lastName: Yup.string()
      .matches(/^[aA-zZ\s]+$/, 'Last Name should only contain alphabetic characters')
      .required('Last Name is required'),
    email: Yup.string().email('Invalid email format').required('Email is required'),
    phone: Yup.string()
      .matches(/^\d{10}$/, 'Phone number should contain 10 digits')
      .required('Phone number is required'),
    department: Yup.string().required('Department is required'),
    category: Yup.string().required('Category is required'),
  });

  const formik = useFormik({
    initialValues: {
      id: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      department: '',
      category: 'employee',
    },
    validationSchema,
    onSubmit: (values) => {
      onFormData(values);
      onClose();
    },
  });

  useEffect(() => {
    if (initialData) {
      formik.setValues(initialData);
    }
  }, [initialData]);

  return (
    <div className="modal" id="addBookingModal" style={{ display: 'block' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">{initialData ? 'Edit User' : 'Create User'}</h5>
            <button type="button" className="close" data-dismiss="modal" aria-label="Close" onClick={onClose}>
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div className="modal-body">
            <form onSubmit={formik.handleSubmit}>
              <div className="form-group">
                <label htmlFor="id">ID</label>
                <input
                  type="text"
                  className="form-control"
                  id="id"
                  name="id"
                  value={formik.values.id}
                  onChange={formik.handleChange}
                  placeholder="Enter ID"
                />
                {formik.errors.id && formik.touched.id && (
                  <div className="text-danger">{formik.errors.id}</div>
                )}
              </div>
              <div className="form-group">
                <label htmlFor="firstName">First Name</label>
                <input
                  type="text"
                  className="form-control"
                  id="firstName"
                  name="firstName"
                  value={formik.values.firstName}
                  onChange={formik.handleChange}
                  placeholder="Enter First Name"
                />
                {formik.errors.firstName && formik.touched.firstName && (
                  <div className="text-danger">{formik.errors.firstName}</div>
                )}
              </div>
              <div className="form-group">
                <label htmlFor="lastName">Last Name</label>
                <input
                  type="text"
                  className="form-control"
                  id="lastName"
                  name="lastName"
                  value={formik.values.lastName}
                  onChange={formik.handleChange}
                  placeholder="Enter Last Name"
                />
                {formik.errors.lastName && formik.touched.lastName && (
                  <div className="text-danger">{formik.errors.lastName}</div>
                )}
              </div>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  placeholder="Enter Email"
                />
                {formik.errors.email && formik.touched.email && (
                  <div className="text-danger">{formik.errors.email}</div>
                )}
              </div>
              <div className="form-group">
                <label htmlFor="phone">Phone</label>
                <input
                  type="tel"
                  className="form-control"
                  id="phone"
                  name="phone"
                  value={formik.values.phone}
                  onChange={formik.handleChange}
                  placeholder="Enter Phone Number"
                />
                {formik.errors.phone && formik.touched.phone && (
                  <div className="text-danger">{formik.errors.phone}</div>
                )}
              </div>
              <div className="form-group">
                <label htmlFor="department">Department</label>
                <select
                  className="form-control"
                  id="department"
                  name="department"
                  value={formik.values.department}
                  onChange={formik.handleChange}
                >
                  <option value="">Select Department</option>
                  {departments.map((dept, index) => (
                    <option key={index} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {formik.errors.department && formik.touched.department && (
                  <div className="text-danger">{formik.errors.department}</div>
                )}
              </div>
              <div className="form-group">
                <label>Category</label><br />
                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="category"
                    id="employee"
                    value="employee"
                    checked={formik.values.category === 'employee'}
                    onChange={formik.handleChange}
                  />
                  <label className="form-check-label" htmlFor="employee">Employee</label>
                </div>
                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="category"
                    id="others"
                    value="others"
                    checked={formik.values.category === 'others'}
                    onChange={formik.handleChange}
                  />
                  <label className="form-check-label" htmlFor="others">Others</label>
                </div>
                {formik.errors.category && formik.touched.category && (
                  <div className="text-danger">{formik.errors.category}</div>
                )}
              </div>
              <button type="submit" className="btn btn-primary">Submit</button>
            </form>
          </div>
        </div>
      </div>
      <style jsx>{`
        .modal-content {
          border-radius: 10px;
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }
        .modal-body {
          max-height: 400px;
          overflow-y: auto;
        }
      `}</style>
    </div>
  );
}

export default UserForm;
