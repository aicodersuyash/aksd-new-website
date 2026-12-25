// Admission process, shared by the homepage and the Admissions page.
export const admissionSteps = [
  { t: "Call or visit the campus", d: "Parents can visit any day from 7 AM to 6 PM to see the classrooms and hostels." },
  { t: "Fill in the admission form", d: "Available at the school office. Bring the documents listed below." },
  { t: "Confirm the admission", d: "Complete the formalities and fees, and hostel registration for residential students." },
] as const;

// Approved by the school, December 2026.
export const admissionDocuments = [
  "Last report card (for Class 1 and above)",
  "Birth certificate",
  "Aadhaar card of the student",
  "Aadhaar cards of the father and mother (needed for the UDISE and APAAR records)",
  "Two passport-size photos of the student",
] as const;
