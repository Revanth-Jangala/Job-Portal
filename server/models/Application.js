import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    candidateName: { type: String, default: 'Unknown' },
    candidateEmail: { type: String, default: '' },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    status: { type: String, enum: ['Pending', 'Accepted', 'Rejected'], default: 'Pending' }
}, { timestamps: true });

export default mongoose.model('Application', applicationSchema);
