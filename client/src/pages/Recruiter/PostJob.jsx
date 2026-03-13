import React, { useState, useContext } from 'react'
import { AppContext } from '../../context/AppContext'
import { useUser } from '@clerk/clerk-react'
import { createJob } from '../../services/api'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'

const PostJob = () => {
    const { user } = useUser()
    const { setJobsData } = useContext(AppContext)
    const navigate = useNavigate()
    const [submitting, setSubmitting] = useState(false)

    const [formData, setFormData] = useState({
        title: '',
        company: '',
        location: '',
        salary: '',
        level: 'Beginner Level',
        description: ''
    })

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!user) {
            toast.error('You must be logged in as a recruiter to post a job.')
            return
        }

        try {
            setSubmitting(true)
            const payload = { ...formData, postedBy: user.id }
            const response = await createJob(payload)
            toast.success('Job posted successfully!')
            setJobsData(prev => [...prev, response.data])
            navigate('/recruiter/jobs')
        } catch (err) {
            console.error(err)
            toast.error('Failed to post job. Please try again.')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className='p-8 max-w-4xl mx-auto'>
            <h2 className='text-3xl font-semibold mb-6'>Post a New Job</h2>
            <form onSubmit={handleSubmit} className='space-y-4 bg-white p-6 shadow rounded-lg'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                        <label className='block text-gray-700 mb-1'>Job Title</label>
                        <input type='text' name='title' value={formData.title} onChange={handleChange} required className='w-full border p-2 rounded' />
                    </div>
                    <div>
                        <label className='block text-gray-700 mb-1'>Company Name</label>
                        <input type='text' name='company' value={formData.company} onChange={handleChange} required className='w-full border p-2 rounded' />
                    </div>
                    <div>
                        <label className='block text-gray-700 mb-1'>Location</label>
                        <input type='text' name='location' value={formData.location} onChange={handleChange} required className='w-full border p-2 rounded' />
                    </div>
                    <div>
                        <label className='block text-gray-700 mb-1'>Salary (e.g., 80000)</label>
                        <input type='number' name='salary' value={formData.salary} onChange={handleChange} required className='w-full border p-2 rounded' />
                    </div>
                </div>

                <div>
                    <label className='block text-gray-700 mb-1'>Job Level</label>
                    <select name='level' value={formData.level} onChange={handleChange} className='w-full border p-2 rounded'>
                        <option value='Beginner Level'>Beginner Level</option>
                        <option value='Intermediate Level'>Intermediate Level</option>
                        <option value='Senior Level'>Senior Level</option>
                    </select>
                </div>

                <div>
                    <label className='block text-gray-700 mb-1'>Description (HTML Supported)</label>
                    <textarea name='description' value={formData.description} onChange={handleChange} required rows='5' className='w-full border p-2 rounded'></textarea>
                </div>

                <button
                    type='submit'
                    disabled={submitting}
                    className='bg-blue-600 text-white px-6 py-2 rounded mt-4 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed'
                >
                    {submitting ? 'Posting...' : 'Post Job'}
                </button>
            </form>
        </div>
    )
}

export default PostJob
