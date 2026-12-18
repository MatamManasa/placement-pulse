import { validateApplication } from '../utils/validation.js';

const date = offset => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

// Fictional example records, not genuine job listings.
export const getDemoApplications = () => [
  { company: 'Nexa Labs', role: 'Frontend Developer Intern', status: 'Interview', priority: 'High', location: 'Hyderabad', deadline: date(2), appliedOn: date(-10), notes: 'Technical interview preparation: React hooks and REST API fundamentals.' },
  { company: 'BrightStack', role: 'Full Stack Developer Intern', status: 'Applied', priority: 'High', location: 'Remote', deadline: date(5), appliedOn: date(-6), notes: 'Submitted portfolio and GitHub link.' },
  { company: 'Vertex Digital', role: 'Software Engineer Intern', status: 'Saved', priority: 'Medium', location: 'Bengaluru', deadline: date(8), notes: 'Review the job description and tailor resume.' },
  { company: 'Orbit Systems', role: 'Node.js Developer Intern', status: 'Applied', priority: 'Medium', location: 'Remote', deadline: date(12), appliedOn: date(-3) },
  { company: 'Lumen Tech', role: 'Graduate Engineer Trainee', status: 'Offer', priority: 'High', location: 'Pune', appliedOn: date(-24), notes: 'Review offer details before responding.' },
  { company: 'Cedar Solutions', role: 'Web Developer Intern', status: 'Rejected', priority: 'Low', location: 'Chennai', appliedOn: date(-18) },
  { company: 'Aster Innovations', role: 'React Developer Intern', status: 'Interview', priority: 'High', location: 'Hyderabad', deadline: date(4), appliedOn: date(-7) },
  { company: 'ClearCloud', role: 'Backend Developer Intern', status: 'Saved', priority: 'Medium', location: 'Remote', deadline: date(15) },
];


export const validatedDemoApplications = () => getDemoApplications().map(record => validateApplication(record));
