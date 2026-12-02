import React from 'react';

function safeVideoUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.toString() : '';
  } catch {
    return '';
  }
}

export default function LessonMaterial({ lesson }) {
  const videoUrl = safeVideoUrl(lesson.videoUrl);

  return (
    <div className="lesson-material">
      {lesson.description ? (
        <p>{lesson.description}</p>
      ) : (
        <p>Lesson material has not been added yet.</p>
      )}
      {videoUrl && (
        <a href={videoUrl} target="_blank" rel="noopener noreferrer">
          Watch lesson video
        </a>
      )}
    </div>
  );
}
