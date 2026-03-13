import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
    title: { type: String, required: true },
    company: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    level: { type: String, required: true },
    salary: { type: Number, required: true },
    postedBy: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('Job', jobSchema);
