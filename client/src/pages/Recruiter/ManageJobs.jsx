import React, { useEffect, useState } from 'react'
import { useUser } from '@clerk/clerk-react'
import { getJobs, deleteJob } from '../../services/api'
import { toast } from 'react-toastify'
import { Link } from 'react-router-dom'
import moment from 'moment'

const ManageJobs = () => {
    const { user } = useUser()
    const [jobs, setJobs] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const fetchRecruiterJobs = async () => {
        if (!user) return
        try {
            setLoading(true)
            const response = await getJobs({ postedBy: user.id })
            setJobs(response.data.jobs || response.data || [])
        } catch (err) {
            console.error(err)
            setError('Failed to load jobs. Please try again.')
            toast.error('Failed to load jobs')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchRecruiterJobs()
    }, [user])

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this job?')) return;
        try {
            await deleteJob(id)
            toast.success('Job deleted successfully')
            setJobs(jobs.filter(job => job._id !== id))
        } catch (err) {
            toast.error('Failed to delete job')
        }
    }

    return (
        <div className='p-8 max-w-5xl mx-auto'>
            <div className='flex justify-between items-center mb-6'>
                <h2 className='text-3xl font-semibold'>Manage Jobs</h2>
                <Link to='/recruiter/post-job' className='bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700'>Post New Job</Link>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full"></div>
                </div>
            ) : error ? (
                <div className="p-8 text-center text-red-500">{error}</div>
            ) : jobs.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                    <p className="text-lg font-medium">You haven't posted any jobs yet.</p>
                    <p className="text-sm mt-2">Click "Post New Job" to get started!</p>
                </div>
            ) : (
                <div className='overflow-x-auto border rounded-xl shadow-sm'>
                    <table className='w-full text-left bg-white'>
                        <thead className='bg-gray-50 text-gray-600'>
                            <tr>
                                <th className='py-3 px-4'>Title</th>
                                <th className='py-3 px-4'>Date</th>
                                <th className='py-3 px-4'>Location</th>
                                <th className='py-3 px-4 text-center'>Applicants</th>
                                <th className='py-3 px-4 text-right'>Action</th>
                            </tr>
                        </thead>
                        <tbody className='divide-y'>
                            {jobs.map(job => (
                                <tr key={job._id} className='text-gray-700'>
                                    <td className='py-3 px-4 font-medium'>{job.title}</td>
                                    <td className='py-3 px-4'>{moment(job.createdAt).format('ll')}</td>
                                    <td className='py-3 px-4'>{job.location}</td>
                                    <td className='py-3 px-4 text-center'>
                                        <Link to={`/recruiter/applications/${job._id}`} className='text-blue-600 hover:underline'>View</Link>
                                    </td>
                                    <td className='py-3 px-4 text-right flex justify-end gap-3'>
                                        <button onClick={() => handleDelete(job._id)} className='text-red-500 hover:text-red-700'>Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

export default ManageJobs