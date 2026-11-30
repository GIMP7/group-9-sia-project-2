// Course changes that touch both the course list (settingsStore) and the files
// (fileStore). Kept here so neither store has to import the other.

import { addCourse, deleteCourse, getSettings, updateCourse } from './settingsStore';
import { renameCourseTag } from './fileStore';

export { addCourse, deleteCourse };

// Rename a course; files tagged with the old tag move to the new one.
export async function saveCourse(id, { tag, name }) {
  const before = getSettings().courses.find((c) => c.id === id);
  await updateCourse(id, { tag, name });
  if (before && before.tag !== tag) await renameCourseTag(before.tag, tag);
}
