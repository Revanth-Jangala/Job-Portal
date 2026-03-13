import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getApplications, updateApplication } from '../../services/api'
import { toast } from 'react-toastify'
import moment from 'moment'

const ViewApplications = () => {
    const { jobId } = useParams()
    const [applicants, setApplicants] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const fetchApplicants = async () => {
        try {
            setLoading(true)
            const response = await getApplications({ jobId })
            setApplicants(response.data)
        } catch (err) {
            console.error(err)
            setError('Failed to load applicants. Please try again.')
            toast.error('Failed to load applicants')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchApplicants()
    }, [jobId])

    const handleStatus = async (id, status) => {
        try {
            await updateApplication(id, status)
            toast.success(`Applicant ${status.toLowerCase()} successfully`)
            setApplicants(applicants.map(app => app._id === id ? { ...app, status } : app))
        } catch (err) {
            toast.error('Failed to update status. Please try again.')
        }
    }

    return (
        <div className='p-8 max-w-5xl mx-auto'>
            <h2 className='text-3xl font-semibold mb-6'>View Applicants</h2>

            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full"></div>
                </div>
            ) : error ? (
                <div className="p-8 text-center text-red-500">{error}</div>
            ) : applicants.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                    <p className="text-lg font-medium">Nobody has applied to this job yet.</p>
                    <p className="text-sm mt-2">Share the job listing to attract candidates!</p>
                </div>
            ) : (
                <div className='overflow-x-auto border rounded-xl shadow-sm'>
                    <table className='w-full text-left bg-white'>
                        <thead className='bg-gray-50 text-gray-600'>
                            <tr>
                                <th className='py-3 px-4'>Candidate Name</th>
                                <th className='py-3 px-4'>Email</th>
                                <th className='py-3 px-4'>Date Applied</th>
                                <th className='py-3 px-4 text-center'>Status</th>
                                <th className='py-3 px-4 text-center'>Action</th>
                            </tr>
                        </thead>
                        <tbody className='divide-y'>
                            {applicants.map(app => (
                                <tr key={app._id} className='text-gray-700'>
                                    <td className='py-3 px-4 font-medium'>{app.candidateName || 'Unknown'}</td>
                                    <td className='py-3 px-4'>{app.candidateEmail || 'N/A'}</td>
                                    <td className='py-3 px-4'>{moment(app.createdAt).format('ll')}</td>
                                    <td className='py-3 px-4 text-center'>
                                        <span className={`px-2 py-1 rounded text-sm ${app.status === 'Accepted' ? 'bg-green-100 text-green-700' :
                                            app.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {app.status}
                                        </span>
                                    </td>
                                    <td className='py-3 px-4 text-center'>
                                        {app.status === 'Pending' ? (
                                            <div className='flex justify-center gap-2'>
                                                <button onClick={() => handleStatus(app._id, 'Accepted')} className='bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm'>Accept</button>
                                                <button onClick={() => handleStatus(app._id, 'Rejected')} className='bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm'>Reject</button>
                                            </div>
                                        ) : (
                                            <span className='text-gray-400 italic'>Reviewed</span>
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

export default ViewApplications