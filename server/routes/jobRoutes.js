import express from 'express';
import Job from '../models/Job.js';

const router = express.Router();

// Get all jobs with filtering and pagination
router.get('/', async (req, res) => {
    try {
        const query = {};

        // Match existing recruiter filter if provided
        if (req.query.postedBy) query.postedBy = req.query.postedBy;

        // Advanced filtering
        if (req.query.search) {
            // Case insensitive title search
            query.title = { $regex: req.query.search, $options: 'i' };
        }

        if (req.query.location) {
            // Support comma separated locations or string regex
            if (req.query.location.includes(',')) {
                query.location = { $in: req.query.location.split(',') };
            } else {
                query.location = { $regex: req.query.location, $options: 'i' };
            }
        }

        if (req.query.level) {
            // Support comma separated levels
            query.level = { $in: req.query.level.split(',') };
        }

        // Pagination setup
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const jobs = await Job.find(query)
            .populate('postedBy', 'name email')
            .skip(skip)
            .limit(limit);

        const total = await Job.countDocuments(query);

        res.json({
            jobs,
            total,
            page,
            totalPages: Math.ceil(total / limit)
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get a single job
router.get('/:id', async (req, res) => {
    try {
        const job = await Job.findById(req.params.id).populate('postedBy', 'name email');
        if (!job) return res.status(404).json({ message: 'Job not found' });
        res.json(job);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create a job
router.post('/', async (req, res) => {
    const job = new Job({
        title: req.body.title,
        company: req.body.company,
        description: req.body.description,
        location: req.body.location,
        level: req.body.level,
        salary: req.body.salary,
        postedBy: req.body.postedBy // Assuming user ID is passed
    });

    try {
        const newJob = await job.save();
        res.status(201).json(newJob);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete a job
router.delete('/:id', async (req, res) => {
    try {
        const job = await Job.findByIdAndDelete(req.params.id);
        if (!job) return res.status(404).json({ message: 'Job not found' });
        res.json({ message: 'Job deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
