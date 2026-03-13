import express from 'express';
import Application from '../models/Application.js';
import { sendStatusEmail } from '../utils/emailService.js';

const router = express.Router();

// Apply for a job
router.post('/', async (req, res) => {
    const application = new Application({
        userId: req.body.userId,
        candidateName: req.body.candidateName || 'Unknown',
        candidateEmail: req.body.candidateEmail || '',
        jobId: req.body.jobId
    });

    try {
        const newApplication = await application.save();
        res.status(201).json(newApplication);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Get applications (filtered by userId or jobId)
router.get('/', async (req, res) => {
    try {
        const query = {};
        if (req.query.userId) query.userId = req.query.userId;
        if (req.query.jobId) query.jobId = req.query.jobId;

        const applications = await Application.find(query)
            .populate('jobId', 'title company location');

        res.json(applications);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update application status + send email notification
router.put('/:id', async (req, res) => {
    try {
        const { status } = req.body;
        const application = await Application.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        ).populate('jobId');

        if (!application) return res.status(404).json({ message: 'Application not found' });

        // Send email to candidate using stored name/email
        if (application.candidateEmail && application.jobId) {
            await sendStatusEmail(
                application.candidateEmail,
                application.candidateName,
                status,
                application.jobId.title,
                application.jobId.company
            );
        }

        res.json(application);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
