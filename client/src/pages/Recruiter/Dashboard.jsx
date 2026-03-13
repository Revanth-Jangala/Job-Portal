import React, { useState, useEffect, useContext } from 'react'
import { useUser } from '@clerk/clerk-react'
import { toast } from 'react-toastify'
import moment from 'moment'
import { getJobs, createJob, deleteJob, getApplications, updateApplication } from '../../services/api'
import Navbar from '../../components/Navbar'
import { AppContext } from '../../context/AppContext'

// ─── POST JOB PANEL ────────────────────────────────────────────────────────────
const PostJobPanel = ({ user, onJobPosted }) => {
    const { setJobsData } = useContext(AppContext)
    const [submitting, setSubmitting] = useState(false)
    const [form, setForm] = useState({
        title: '', company: '', location: '', salary: '', level: 'Beginner Level', description: ''
    })

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!user) { toast.error('You must be logged in.'); return }
        try {
            setSubmitting(true)
            const res = await createJob({ ...form, postedBy: user.id })
            toast.success('Job posted successfully!')
            setJobsData(prev => [...prev, res.data])
            setForm({ title: '', company: '', location: '', salary: '', level: 'Beginner Level', description: '' })
            onJobPosted()
        } catch (err) {
            toast.error('Failed to post job. Please try again.')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div>
            <h3 className='text-2xl font-semibold mb-6 text-gray-800'>Post a New Job</h3>
            <form onSubmit={handleSubmit} className='space-y-4 bg-white p-6 shadow-sm rounded-xl border'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                        <label className='block text-gray-700 text-sm font-medium mb-1'>Job Title</label>
                        <input type='text' name='title' value={form.title} onChange={handleChange} required
                            className='w-full border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none' />
                    </div>
                    <div>
                        <label className='block text-gray-700 text-sm font-medium mb-1'>Company Name</label>
                        <input type='text' name='company' value={form.company} onChange={handleChange} required
                            className='w-full border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none' />
                    </div>
                    <div>
                        <label className='block text-gray-700 text-sm font-medium mb-1'>Location</label>
                        <input type='text' name='location' value={form.location} onChange={handleChange} required
                            className='w-full border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none' />
                    </div>
                    <div>
                        <label className='block text-gray-700 text-sm font-medium mb-1'>Salary (e.g. 80000)</label>
                        <input type='number' name='salary' value={form.salary} onChange={handleChange} required
                            className='w-full border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none' />
                    </div>
                </div>
                <div>
                    <label className='block text-gray-700 text-sm font-medium mb-1'>Job Level</label>
                    <select name='level' value={form.level} onChange={handleChange}
                        className='w-full border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none'>
                        <option>Beginner Level</option>
                        <option>Intermediate Level</option>
                        <option>Senior Level</option>
                    </select>
                </div>
                <div>
                    <label className='block text-gray-700 text-sm font-medium mb-1'>Description</label>
                    <textarea name='description' value={form.description} onChange={handleChange} required rows='5'
                        className='w-full border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none' />
                </div>
                <button type='submit' disabled={submitting}
                    className='bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-60 disabled:cursor-not-allowed'>
                    {submitting ? 'Posting...' : 'Post Job'}
                </button>
            </form>
        </div>
    )
}

// ─── MANAGE JOBS PANEL ──────────────────────────────────────────────────────────
const ManageJobsPanel = ({ user, onViewApplicants }) => {
    const [jobs, setJobs] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const fetchJobs = async () => {
        if (!user) return
        try {
            setLoading(true)
            const res = await getJobs({ postedBy: user.id })
            setJobs(res.data.jobs || res.data || [])
        } catch (err) {
            setError('Failed to load jobs. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchJobs() }, [user])

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this job?')) return
        try {
            await deleteJob(id)
            toast.success('Job deleted')
            setJobs(jobs.filter(j => j._id !== id))
        } catch {
            toast.error('Failed to delete job')
        }
    }

    if (loading) return (
        <div className='flex justify-center py-16'>
            <div className='animate-spin h-10 w-10 border-b-2 border-blue-600 rounded-full' />
        </div>
    )

    if (error) return <p className='text-center text-red-500 py-12'>{error}</p>

    return (
        <div>
            <h3 className='text-2xl font-semibold mb-6 text-gray-800'>My Job Listings</h3>
            {jobs.length === 0 ? (
                <div className='text-center py-16 bg-white rounded-xl border shadow-sm'>
                    <p className='text-lg font-medium text-gray-500'>You haven't posted any jobs yet.</p>
                    <p className='text-sm text-gray-400 mt-1'>Switch to "Post Job" to create your first listing.</p>
                </div>
            ) : (
                <div className='overflow-x-auto border rounded-xl shadow-sm bg-white'>
                    <table className='w-full text-left'>
                        <thead className='bg-gray-50 text-gray-600 text-sm'>
                            <tr>
                                <th className='py-3 px-5'>Job Title</th>
                                <th className='py-3 px-5'>Company</th>
                                <th className='py-3 px-5'>Location</th>
                                <th className='py-3 px-5'>Posted</th>
                                <th className='py-3 px-5 text-center'>Applicants</th>
                                <th className='py-3 px-5 text-right'>Actions</th>
                            </tr>
                        </thead>
                        <tbody className='divide-y text-sm text-gray-700'>
                            {jobs.map(job => (
                                <tr key={job._id} className='hover:bg-gray-50 transition'>
                                    <td className='py-3 px-5 font-medium'>{job.title}</td>
                                    <td className='py-3 px-5'>{job.company}</td>
                                    <td className='py-3 px-5'>{job.location}</td>
                                    <td className='py-3 px-5'>{moment(job.createdAt).format('ll')}</td>
                                    <td className='py-3 px-5 text-center'>
                                        <button onClick={() => onViewApplicants(job)}
                                            className='text-blue-600 hover:underline font-medium'>
                                            View
                                        </button>
                                    </td>
                                    <td className='py-3 px-5 text-right'>
                                        <button onClick={() => handleDelete(job._id)}
                                            className='text-red-500 hover:text-red-700 font-medium'>
                                            Delete
                                        </button>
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

// ─── VIEW APPLICANTS PANEL ──────────────────────────────────────────────────────
const ViewApplicantsPanel = ({ job }) => {
    const [applicants, setApplicants] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const fetchApplicants = async () => {
            try {
                setLoading(true)
                const res = await getApplications({ jobId: job._id })
                setApplicants(res.data)
            } catch {
                setError('Failed to load applicants.')
            } finally {
                setLoading(false)
            }
        }
        fetchApplicants()
    }, [job._id])

    const handleStatus = async (id, status) => {
        try {
            await updateApplication(id, status)
            toast.success(`Applicant ${status.toLowerCase()}`)
            setApplicants(applicants.map(a => a._id === id ? { ...a, status } : a))
        } catch {
            toast.error('Failed to update status')
        }
    }

    if (loading) return (
        <div className='flex justify-center py-16'>
            <div className='animate-spin h-10 w-10 border-b-2 border-blue-600 rounded-full' />
        </div>
    )

    if (error) return <p className='text-center text-red-500 py-12'>{error}</p>

    return (
        <div>
            <div className='mb-6'>
                <h3 className='text-2xl font-semibold text-gray-800'>Applicants</h3>
                <p className='text-gray-500 text-sm mt-1'>
                    <span className='font-medium text-gray-700'>{job.title}</span> · {job.company} · {job.location}
                </p>
            </div>

            {applicants.length === 0 ? (
                <div className='text-center py-16 bg-white rounded-xl border shadow-sm'>
                    <p className='text-lg font-medium text-gray-500'>No applicants yet.</p>
                    <p className='text-sm text-gray-400 mt-1'>Candidates will appear here once they apply.</p>
                </div>
            ) : (
                <div className='overflow-x-auto border rounded-xl shadow-sm bg-white'>
                    <table className='w-full text-left'>
                        <thead className='bg-gray-50 text-gray-600 text-sm'>
                            <tr>
                                <th className='py-3 px-5'>Candidate</th>
                                <th className='py-3 px-5'>Email</th>
                                <th className='py-3 px-5'>Applied On</th>
                                <th className='py-3 px-5 text-center'>Status</th>
                                <th className='py-3 px-5 text-center'>Decision</th>
                            </tr>
                        </thead>
                        <tbody className='divide-y text-sm text-gray-700'>
                            {applicants.map(app => (
                                <tr key={app._id} className='hover:bg-gray-50 transition'>
                                    <td className='py-3 px-5 font-medium'>
                                        {app.candidateName || 'Unknown'}
                                    </td>
                                    <td className='py-3 px-5'>{app.candidateEmail || '—'}</td>
                                    <td className='py-3 px-5'>{moment(app.createdAt).format('ll')}</td>
                                    <td className='py-3 px-5 text-center'>
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${app.status === 'Accepted' ? 'bg-green-100 text-green-700' :
                                            app.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {app.status}
                                        </span>
                                    </td>
                                    <td className='py-3 px-5 text-center'>
                                        {app.status === 'Pending' ? (
                                            <div className='flex justify-center gap-2'>
                                                <button onClick={() => handleStatus(app._id, 'Accepted')}
                                                    className='bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg text-xs font-medium transition'>
                                                    Accept
                                                </button>
                                                <button onClick={() => handleStatus(app._id, 'Rejected')}
                                                    className='bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-xs font-medium transition'>
                                                    Reject
                                                </button>
                                            </div>
                                        ) : (
                                            <span className='text-gray-400 italic text-xs'>Reviewed</span>
                                        )}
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

// ─── MAIN DASHBOARD ─────────────────────────────────────────────────────────────
const TABS = ['post-job', 'manage-jobs', 'view-applicants']

const Dashboard = () => {
    const { user } = useUser()
    const [activeTab, setActiveTab] = useState('manage-jobs')
    const [selectedJob, setSelectedJob] = useState(null)

    const handleViewApplicants = (job) => {
        setSelectedJob(job)
        setActiveTab('view-applicants')
    }

    const handleJobPosted = () => {
        setActiveTab('manage-jobs')
    }

    const tabs = [
        { id: 'post-job', label: '+ Post Job' },
        { id: 'manage-jobs', label: 'Manage Jobs' },
        { id: 'view-applicants', label: selectedJob ? `Applicants · ${selectedJob.title}` : 'View Applicants', disabled: !selectedJob },
    ]

    return (
        <div className='min-h-screen bg-gray-50'>
            <Navbar />

            {/* Header */}
            <div className='bg-white border-b'>
                <div className='max-w-6xl mx-auto px-6 py-6'>
                    <h1 className='text-3xl font-bold text-gray-900'>Recruiter Dashboard</h1>
                    <p className='text-gray-500 text-sm mt-1'>
                        Welcome back{user?.firstName ? `, ${user.firstName}` : ''}! Manage your job postings and applicants below.
                    </p>
                </div>

                {/* Tab Navigation */}
                <div className='max-w-6xl mx-auto px-6'>
                    <div className='flex gap-1'>
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => !tab.disabled && setActiveTab(tab.id)}
                                disabled={tab.disabled}
                                className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id
                                    ? 'border-blue-600 text-blue-600'
                                    : tab.disabled
                                        ? 'border-transparent text-gray-300 cursor-not-allowed'
                                        : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Panel Content */}
            <div className='max-w-6xl mx-auto px-6 py-8'>
                {activeTab === 'post-job' && (
                    <PostJobPanel user={user} onJobPosted={handleJobPosted} />
                )}
                {activeTab === 'manage-jobs' && (
                    <ManageJobsPanel user={user} onViewApplicants={handleViewApplicants} />
                )}
                {activeTab === 'view-applicants' && selectedJob && (
                    <ViewApplicantsPanel job={selectedJob} />
                )}
            </div>
        </div>
    )
}

export default Dashboard