import type { Field, FormDefinition } from '../src/types.ts';
import { conference } from './conference.ts';

// Form ekranı, sunucu doğrulaması ve Google Sheets sütunları bu dosyadan üretilir.
// Alanları değiştirdikten sonra: npm run sheets:build

const edition = `${conference.name} ${conference.year}`;

const fullName: Field = { key: 'full_name', label: 'Full Name', column: 'Full name', required: true, min: 3, max: 100, placeholder: 'Your full name' };
const school: Field = { key: 'school', label: 'School', required: true, max: 150, placeholder: 'Your school or institution' };
const email: Field = { key: 'email', label: 'Email', type: 'email', required: true };
const phone: Field = { key: 'phone', label: 'Phone', type: 'tel', required: true, wide: true };
const grade: Field = { key: 'grade', label: 'Grade', type: 'select', required: true, options: ['Prep', '9th Grade', '10th Grade', '11th Grade', '12th Grade'] };
const personal = [fullName, school, grade, email, phone];

const munExperience: Field = { key: 'mun_experience', label: 'MUN Experience', column: 'MUN experience', type: 'textarea', max: 3000, placeholder: 'List your previous MUN conferences, committees, and awards.\nLeave blank if this is your first conference.' };
const message: Field = { key: 'message', label: 'Anything you want to add', column: 'Additional information', type: 'textarea', max: 2000, placeholder: "Any additional information you'd like us to know..." };
const references = (placeholder: string): Field => ({ key: 'references', label: 'References', type: 'textarea', max: 1000, placeholder });
const munReferences = references('Names and contact details of people who can speak to your MUN experience (e.g. a previous chair or faculty advisor).');

const committeePreferences = {
  title: 'Committee Preferences',
  fields: [
    { key: 'committee_1', label: '1st Choice', column: '1st committee', type: 'committee', required: true },
    { key: 'committee_2', label: '2nd Choice', column: '2nd committee', type: 'committee', required: true },
    { key: 'committee_3', label: '3rd Choice', column: '3rd committee', type: 'committee', required: true },
  ] satisfies Field[],
};

export const forms: Record<string, FormDefinition> = {
  delegate: {
    enabled: true,
    sheet: 'Delegates',
    icon: 'user',
    name: 'Delegate',
    summary: 'Represent a nation in committee',
    title: 'Delegate Application',
    description: 'Represent a nation in one of our committees. Please fill out the application form carefully.',
    sections: [
      { title: 'General Information', fields: personal },
      { title: 'MUN Experience', fields: [munExperience] },
      committeePreferences,
      { title: 'Motivation Letter', fields: [
        { key: 'motivation_letter', label: `Why do you want to attend ${edition}? What do you hope to gain from the experience?`, column: 'Motivation letter', type: 'textarea', required: true, min: 150, max: 5000 },
      ] },
      { title: 'Additional Info & References', fields: [message, munReferences] },
    ],
  },

  delegation: {
    enabled: true,
    sheet: 'Delegations',
    icon: 'users',
    name: 'Delegation',
    summary: 'Register your school as a group',
    title: 'Delegation Registration',
    description: `Register your school's delegation and bring your team to ${edition}.`,
    sections: [
      { title: 'Delegation Setup', fields: [
        { ...fullName, label: 'Full Name (Head Delegate)' },
        school,
        { key: 'delegation_name', label: 'Delegation Name', column: 'Delegation name', required: true, max: 150, placeholder: 'Enter your delegation name' },
        { key: 'expected_members', label: 'Expected Members', column: 'Expected members', type: 'number', required: true, min: 1, max: 200, placeholder: 'e.g. 12' },
      ] },
      { title: 'Contact Details', fields: [
        { ...email, label: 'Your Email', column: 'Email' },
        { ...phone, label: 'Your Phone', column: 'Phone', wide: false },
        { key: 'member_emails', label: 'All Member Emails', column: 'Member emails', type: 'textarea', required: true, max: 3000, placeholder: 'student1@school.com\nstudent2@school.com' },
        { key: 'member_phones', label: 'All Member Phone Numbers', column: 'Member phones', type: 'textarea', required: true, max: 1500, placeholder: '0555 000 00 00\n0555 111 11 11' },
      ] },
      { title: 'Additional Information', fields: [message] },
    ],
  },

  chairboard: {
    enabled: true,
    sheet: 'Chairboard',
    icon: 'gavel',
    name: 'Chairboard',
    summary: 'Lead and moderate a committee',
    title: 'Chairboard Registration',
    description: 'Apply to chair a committee and lead discussions.',
    sections: [
      { title: 'Personal Details', fields: personal },
      { title: 'MUN Experience', fields: [munExperience] },
      committeePreferences,
      { title: 'Motivation', fields: [
        { key: 'motivation_letter', label: 'Motivation Letter', column: 'Motivation letter', type: 'textarea', required: true, min: 150, max: 5000, placeholder: `Why do you want to chair at ${conference.name}? Describe your leadership style and what you bring to the committee.` },
      ] },
      { title: 'Technical Details', fields: [
        { key: 'crisis_directive', label: 'Sample Crisis Directive (for crisis directors)', column: 'Crisis directive', type: 'textarea', max: 3000, placeholder: 'If you are applying as a Crisis Director, share a sample directive you would inject into a committee. Leave blank if you are applying for a GA committee.' },
        { key: 'ga_procedure', label: 'GA Procedure (for GA chairs)', column: 'GA procedure', type: 'textarea', max: 3000, placeholder: 'If you are applying for a GA committee, walk us through how you would run the session and establish speakers list. Leave blank if you are applying as a Crisis Director.' },
      ] },
      { title: 'Scenario Questions', fields: [
        { key: 'q_ai_suspicion', label: "You have listened to a delegate's speeches and you suspect that the delegate is using AI. What would you do?", column: 'AI suspicion response', type: 'textarea', required: true, max: 2000, placeholder: 'Your answer...' },
        { key: 'q_final_documents', label: 'Explain the final documents and their details (Resolution Paper, Declaration, Communiqué, Final Directive, Bill)', column: 'Final documents response', type: 'textarea', required: true, max: 3000, placeholder: 'Your answer...' },
        { key: 'q_directive_help', label: 'One of your delegates is having troubles in writing a directive. What would you do to solve this issue? (for crisis applicants)', column: 'Directive help response', type: 'textarea', max: 2000, placeholder: 'Your answer (Optional if not applying for crisis)...' },
        { key: 'q_resolution_paper', label: "There is 1 session left and half of the final document hasn't been written. What would you do in the last session to finish the final document?", column: 'Resolution paper response', type: 'textarea', max: 3000, placeholder: 'Your answer (Optional if not applying for GA)...' },
        { key: 'q_disagreement', label: 'You and another Chairboard member had different opinions regarding a procedural matter, and the other Chairboard member insisted that their opinion was correct and this disagreement started to affect the committee. What would you do to resolve this issue?', column: 'Disagreement response', type: 'textarea', required: true, max: 3000, placeholder: 'Your answer...' },
      ] },
      { title: 'Additional Details', fields: [message, munReferences] },
    ],
  },

  admin: {
    enabled: true,
    sheet: 'Admin Staff',
    icon: 'settings',
    name: 'Admin Staff',
    summary: 'Help organise the conference',
    title: 'Admin Staff Registration',
    description: 'Join our organising team behind the scenes.',
    sections: [
      { title: 'Personal Details', fields: personal },
      { title: 'Experience & References', fields: [
        { key: 'experience', label: 'Organization Experience', column: 'Experience', type: 'textarea', max: 3000, placeholder: "List any clubs, student councils, event organizations, or other groups you've been part of. Leave blank if none." },
        references('Names and contact details of teachers or coordinators who can speak to your experience.'),
      ] },
      { title: 'Additional Details', fields: [message] },
    ],
  },

  press: {
    enabled: true,
    sheet: 'Press',
    icon: 'camera',
    name: 'Press',
    summary: 'Cover the event as journalist or photographer',
    title: 'Press Corps Registration',
    description: `Cover ${edition} as a journalist or photographer.`,
    sections: [
      { title: 'Personal Details', fields: personal },
      { title: 'Experience & Equipment', fields: [
        { key: 'experience', label: 'Organization / Publication Experience', column: 'Experience', type: 'textarea', max: 3000, placeholder: "List any newspapers, magazines, photography clubs, school publications, or other organizations you've been part of. Leave blank if none." },
        { key: 'camera_model', label: 'Camera Brand / Model', column: 'Camera model', max: 150, wide: true, placeholder: 'e.g. Canon EOS 90D, Sony α6400, iPhone 15 Pro' },
        references('Names and contact details of teachers, editors, or coordinators who can speak to your work.'),
      ] },
      { title: 'Additional Details', fields: [message] },
    ],
  },
};
