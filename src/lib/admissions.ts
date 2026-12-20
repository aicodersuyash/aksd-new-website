// Admission process, shared by the homepage and the Admissions page.
export const admissionSteps = [
  { t: "Call or visit the campus", d: "The office is open every day, 7 AM to 6 PM. Families are welcome to see the classrooms and hostels." },
  { t: "Fill in the admission form", d: "Available at the school office. Bring the last report card, birth certificate and passport photos." },
  { t: "Meet us for a short interaction", d: "A brief conversation and basic assessment so we know where your child stands." },
  { t: "Confirm the admission", d: "Complete the formalities and fees, and hostel registration for residential students." },
] as const;

export const admissionDocuments = [
  "Last report card (for Class 1 and above)",
  "Birth certificate",
  "Recent passport-size photos of the student",
] as const;
