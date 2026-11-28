export const PREFERRED_ROLES = [
  'Frontend Engineering Intern',
  'Backend Engineering Intern',
  'Full Stack Engineering Intern',
  'Product Design Intern',
  'Data Science Intern',
  'Machine Learning Intern',
  'Mobile Engineering Intern',
  'Product Management Intern',
];

export const GRADUATION_YEARS = ['2026', '2027', '2028', '2029', '2030'];

export const APPLICATION_STATUSES = [
  'Saved',
  'Applied',
  'Interviewing',
  'Offer',
];

function daysAgoIso(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function hoursFromNowIso(hours) {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

export const SAMPLE_APPLICATIONS = [
  {
    id: 'app-1',
    company: 'Stripe',
    role: 'Software Engineering Intern',
    location: 'San Francisco, CA (Hybrid)',
    status: 'Interviewing',
    appliedDate: daysAgoIso(14).slice(0, 10),
    lastUpdatedAt: daysAgoIso(2),
    interviewAt: hoursFromNowIso(26),
    notes: 'Completed technical screen; system design round scheduled soon.',
  },
  {
    id: 'app-2',
    company: 'Linear',
    role: 'Frontend Engineering Intern',
    location: 'Remote',
    status: 'Applied',
    appliedDate: daysAgoIso(10).slice(0, 10),
    lastUpdatedAt: daysAgoIso(10),
    notes: 'Submitted portfolio and GitHub profile. Waiting on recruiter response.',
  },
  {
    id: 'app-3',
    company: 'Figma',
    role: 'Product Engineering Intern',
    location: 'New York, NY',
    status: 'Saved',
    appliedDate: daysAgoIso(8).slice(0, 10),
    lastUpdatedAt: daysAgoIso(8),
    notes: 'Drafting cover note before final submission.',
  },
  {
    id: 'app-4',
    company: 'Vercel',
    role: 'Full Stack Engineering Intern',
    location: 'Remote',
    status: 'Offer',
    appliedDate: daysAgoIso(28).slice(0, 10),
    lastUpdatedAt: daysAgoIso(2),
    notes: 'Summer cohort offer received.',
  },
];
