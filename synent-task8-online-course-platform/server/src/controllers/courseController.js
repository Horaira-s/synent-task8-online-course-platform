import Course from '../models/Course.js';
import { coursePreview } from '../utils/coursePresentation.js';

export async function listCourses(req, res, next) {
  try {
    const { search = '', category = '', level = '', type = '' } = req.query;
    const filter = { published: true };
    if (category) filter.category = category;
    if (level) filter.level = level;
    if (type === 'free') filter.price = 0;
    if (type === 'paid') filter.price = { $gt: 0 };
    if (search) filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { subtitle: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
    const courses = (await Course.find(filter).sort({ createdAt: -1 })).map(coursePreview);
    res.json({ courses });
  } catch (err) { next(err); }
}

export async function getCourse(req, res, next) {
  try {
    const course = await Course.findOne({ $or: [{ _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }, { slug: req.params.id }] , published: true });
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    res.json({ course: coursePreview(course) });
  } catch (err) { next(err); }
}
