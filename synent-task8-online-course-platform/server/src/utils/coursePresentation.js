export function coursePreview(course) {
  const data = typeof course.toObject === 'function' ? course.toObject() : course;
  return {
    ...data,
    modules: (data.modules || []).map(module => ({
      _id: module._id,
      title: module.title,
      lessons: (module.lessons || []).map(lesson => ({
        _id: lesson._id,
        title: lesson.title,
        duration: lesson.duration
      }))
    }))
  };
}
