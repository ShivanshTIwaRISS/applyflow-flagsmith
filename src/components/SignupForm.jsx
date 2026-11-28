import { useState } from 'react';
import { GRADUATION_YEARS, PREFERRED_ROLES } from '../data/sampleApplications';

const INITIAL_FORM = {
  name: '',
  email: '',
  preferredRole: '',
  college: '',
  graduationYear: '',
  skills: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Reusable signup form supporting two experiment variants:
 * - 'quick_signup': Name, Email, Preferred Role
 * - 'detailed_signup': Name, Email, Preferred Role, College, Graduation Year, Skills
 */
export default function SignupForm({ variant = 'quick_signup', onSignup }) {
  const isDetailed = variant === 'detailed_signup';

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function validate() {
    const nextErrors = {};

    if (!formData.name.trim()) {
      nextErrors.name = 'Full name is required.';
    }

    if (!formData.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(formData.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!formData.preferredRole) {
      nextErrors.preferredRole = 'Select a preferred internship role.';
    }

    if (isDetailed) {
      if (!formData.college.trim()) {
        nextErrors.college = 'College or university is required.';
      }
      if (!formData.graduationYear) {
        nextErrors.graduationYear = 'Select your graduation year.';
      }
      if (!formData.skills.trim()) {
        nextErrors.skills = 'List at least one skill (e.g., React, Python).';
      }
    }

    return nextErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      preferredRole: formData.preferredRole,
      variant,
    };

    if (isDetailed) {
      payload.college = formData.college.trim();
      payload.graduationYear = formData.graduationYear;
      payload.skills = formData.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean);
    }

    onSignup(payload);
  }

  return (
    <div className="signup-card">
      <div className="signup-card-header">
        <h2>{isDetailed ? 'Create your student profile' : 'Get started in seconds'}</h2>
        <p>
          {isDetailed
            ? 'Tell us a bit about your background to personalize your internship tracker.'
            : 'Start organizing your internship applications in one place.'}
        </p>
      </div>

      <form className="signup-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="signup-name">Full Name</label>
          <input
            id="signup-name"
            name="name"
            type="text"
            placeholder="Alex Rivera"
            value={formData.name}
            onChange={handleChange}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'signup-name-error' : undefined}
          />
          {errors.name && (
            <span id="signup-name-error" className="field-error">
              {errors.name}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="signup-email">Email Address</label>
          <input
            id="signup-email"
            name="email"
            type="email"
            placeholder="alex@university.edu"
            value={formData.email}
            onChange={handleChange}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'signup-email-error' : undefined}
          />
          {errors.email && (
            <span id="signup-email-error" className="field-error">
              {errors.email}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="signup-role">Preferred Role</label>
          <select
            id="signup-role"
            name="preferredRole"
            value={formData.preferredRole}
            onChange={handleChange}
            aria-invalid={Boolean(errors.preferredRole)}
            aria-describedby={errors.preferredRole ? 'signup-role-error' : undefined}
          >
            <option value="">Select a role...</option>
            {PREFERRED_ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
          {errors.preferredRole && (
            <span id="signup-role-error" className="field-error">
              {errors.preferredRole}
            </span>
          )}
        </div>

        {isDetailed && (
          <>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="signup-college">College / University</label>
                <input
                  id="signup-college"
                  name="college"
                  type="text"
                  placeholder="State University"
                  value={formData.college}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.college)}
                  aria-describedby={errors.college ? 'signup-college-error' : undefined}
                />
                {errors.college && (
                  <span id="signup-college-error" className="field-error">
                    {errors.college}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="signup-grad-year">Graduation Year</label>
                <select
                  id="signup-grad-year"
                  name="graduationYear"
                  value={formData.graduationYear}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.graduationYear)}
                  aria-describedby={
                    errors.graduationYear ? 'signup-grad-year-error' : undefined
                  }
                >
                  <option value="">Select year...</option>
                  {GRADUATION_YEARS.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
                {errors.graduationYear && (
                  <span id="signup-grad-year-error" className="field-error">
                    {errors.graduationYear}
                  </span>
                )}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="signup-skills">Skills</label>
              <input
                id="signup-skills"
                name="skills"
                type="text"
                placeholder="React, TypeScript, Python, SQL"
                value={formData.skills}
                onChange={handleChange}
                aria-invalid={Boolean(errors.skills)}
                aria-describedby={errors.skills ? 'signup-skills-error' : undefined}
              />
              <span className="field-hint">Separate multiple skills with commas</span>
              {errors.skills && (
                <span id="signup-skills-error" className="field-error">
                  {errors.skills}
                </span>
              )}
            </div>
          </>
        )}

        <button type="submit" className="btn btn-primary btn-block">
          {isDetailed ? 'Complete Profile & Start Tracking' : 'Start Tracking Internships'}
        </button>
      </form>
    </div>
  );
}
