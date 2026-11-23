// Starter course list for a new install. Students edit their own list in
// Account > My Courses (saved in settingsStore), so this is only the default.
// `tag` is what lists show ("CS 101"); `name` is the optional full course name.

export const DEFAULT_COURSES = [
  { id: 'cs-101', tag: 'CS 101', name: 'Data Structures' },
  { id: 'cs-205', tag: 'CS 205', name: 'Operating Systems' },
  { id: 'it-204', tag: 'IT 204', name: 'Database Systems' },
  { id: 'se-302', tag: 'SE 302', name: 'Software Engineering' },
  { id: 'ux-design', tag: 'UX Design', name: 'Human-Computer Interaction' },
  { id: 'hum-110', tag: 'HUM 110', name: 'Ethics and Society' },
];

// "CS 101 - Data Structures", or just "CS 101" when there's no name.
export function courseLabel(course) {
  return course.name ? `${course.tag} - ${course.name}` : course.tag;
}
