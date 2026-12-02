import Course from '../models/Course.js';
import { catalogCourses } from './courseCatalog.js';

const demoCourses = [
  {
    title: 'Modern React from Zero to Production', slug: 'modern-react-zero-to-production',
    subtitle: 'Build real interfaces with components, hooks and modern patterns.',
    description: 'Learn React step by step, from your first component to a polished application. Practice reusable UI, state, routing, forms and deployment workflows.',
    category: 'Web Development', level: 'Beginner', price: 1499,
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=900',
    instructor: 'Ayesha Rahman',
    modules: [
      { title: 'React foundations', lessons: [
        { title: 'Welcome and setup', description: 'Prepare your development environment.', duration: '8 min' },
        { title: 'Components and JSX', description: 'Understand the building blocks of React.', duration: '14 min' },
        { title: 'Props and reusable UI', description: 'Pass data between components.', duration: '16 min' }
      ]},
      { title: 'State and application flow', lessons: [
        { title: 'State with useState', description: 'Make interfaces interactive.', duration: '18 min' },
        { title: 'Effects and data fetching', description: 'Work with external data.', duration: '20 min' }
      ]}
    ]
  },
  {
    title: 'Python for Practical Data Analysis', slug: 'python-practical-data-analysis',
    subtitle: 'Turn raw data into clear, useful insights.',
    description: 'Explore Python, Pandas and data visualization through practical examples. Clean datasets, summarize patterns and communicate findings.',
    category: 'Data Science', level: 'Intermediate', price: 1899,
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900',
    instructor: 'Mahin Chowdhury',
    modules: [
      { title: 'Python data toolkit', lessons: [
        { title: 'Python refresh', description: 'Review core Python concepts.', duration: '12 min' },
        { title: 'Working with Pandas', description: 'Load and inspect tabular data.', duration: '19 min' }
      ]},
      { title: 'Explore and communicate', lessons: [
        { title: 'Data cleaning workflow', description: 'Handle missing values and duplicates.', duration: '17 min' },
        { title: 'Visualize your findings', description: 'Build readable charts.', duration: '21 min' }
      ]}
    ]
  },
  {
    title: 'UI Design Essentials', slug: 'ui-design-essentials',
    subtitle: 'Design clear, consistent and accessible digital products.',
    description: 'Learn visual hierarchy, spacing, color, typography, wireframes and practical interface design habits.',
    category: 'Design', level: 'Beginner', price: 0,
    thumbnail: 'https://images.unsplash.com/photo-156作品?w=900',
    instructor: 'Nadia Karim',
    modules: [
      { title: 'Design fundamentals', lessons: [
        { title: 'Visual hierarchy', description: 'Guide attention with layout.', duration: '10 min' },
        { title: 'Color and typography', description: 'Create a consistent visual language.', duration: '15 min' }
      ]},
      { title: 'From idea to interface', lessons: [
        { title: 'Wireframing a page', description: 'Plan a page before polishing it.', duration: '16 min' }
      ]}
    ]
  }
];

export async function seedCoursesIfEmpty() {
  const count = await Course.countDocuments();
  if (!count) {
    // Remove malformed placeholder URL in sample course before seeding.
    demoCourses[2].thumbnail = 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=900';
    await Course.insertMany(demoCourses);
    console.log('Sample courses inserted.');
  }

  const operations = catalogCourses.map(course => ({
    updateOne: {
      filter: { slug: course.slug },
      update: { $setOnInsert: course },
      upsert: true
    }
  }));
  const result = await Course.bulkWrite(operations, { ordered: false });
  if (result.upsertedCount) {
    console.log(`Added ${result.upsertedCount} catalog courses.`);
  }

  const materialUpdates = catalogCourses.flatMap(course =>
    course.modules.flatMap((module, moduleIndex) =>
      module.lessons.map((lesson, lessonIndex) => ({
        updateOne: {
          filter: {
            slug: course.slug,
            [`modules.${moduleIndex}.title`]: module.title,
            [`modules.${moduleIndex}.lessons.${lessonIndex}.title`]: lesson.title,
            [`modules.${moduleIndex}.lessons.${lessonIndex}.description`]: { $in: ['', null] }
          },
          update: {
            $set: {
              [`modules.${moduleIndex}.lessons.${lessonIndex}.description`]: lesson.description
            }
          }
        }
      }))
    )
  );
  await Course.bulkWrite(materialUpdates, { ordered: false });
}
