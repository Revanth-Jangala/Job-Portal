import React, { useEffect, useState, useContext } from 'react'
import { useParams } from 'react-router-dom'
import { assets } from '../assets/assets'
import Navbar from '../components/Navbar'
import { toast } from 'react-toastify'
import { useUser, useClerk } from '@clerk/clerk-react'
import { AppContext } from '../context/AppContext'
import { getJobById, applyJob } from '../services/api'

const ApplyJob = () => {
  const { id } = useParams()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [applying, setApplying] = useState(false)

  const { user } = useUser()
  const { openSignIn } = useClerk()

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true)
        const response = await getJobById(id)
        setJob(response.data)
      } catch (err) {
        console.error('Error fetching job details', err)
        setError('Failed to load job details. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    fetchJob()
  }, [id])

  const handleApply = async () => {
    if (!user) {
      toast.info('Please log in to apply for this job.')
      openSignIn()
      return
    }

    try {
      setApplying(true)
      await applyJob({
        userId: user.id,
        candidateName: user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
        candidateEmail: user.primaryEmailAddress?.emailAddress || '',
        jobId: job._id
      })
      toast.success('Applied to ' + job.title + ' successfully!')
    } catch (err) {
      toast.error('Failed to apply. You might have already applied.')
      console.error(err)
    } finally {
      setApplying(false)
    }
  }

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="container mx-auto p-4 py-16 flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    )
  }

  if (error || !job) {
    return (
      <div>
        <Navbar />
        <div className="container mx-auto p-4 py-16 text-center">
          <p className="text-red-500 text-lg">{error || 'Job not found.'}</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <Navbar />
      <div className="container mx-auto p-4 py-8">
        <div className="bg-white border rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
              <img src={assets.company_icon} alt={job.company} className="h-16 w-16 p-2 border rounded bg-white shadow-sm" />
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{job.title}</h1>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-3 text-gray-600 text-sm">
                  <span className="flex items-center gap-1.5"><img className="h-4" src={assets.suitcase_icon} alt="company" /> {job.company}</span>
                  <span className="flex items-center gap-1.5"><img className="h-4" src={assets.location_icon} alt="location" /> {job.location}</span>
                  <span className="flex items-center gap-1.5"><img className="h-4" src={assets.person_icon} alt="level" /> {job.level}</span>
                  <span className="flex items-center gap-1.5"><img className="h-4" src={assets.money_icon} alt="salary" /> ${job.salary.toLocaleString()}</span>
                </div>
              </div>
            </div>
            <button
              onClick={handleApply}
              disabled={applying}
              className="bg-blue-600 text-white px-8 py-3 rounded hover:bg-blue-700 transition shadow disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {applying ? 'Applying...' : 'Apply Now'}
            </button>
          </div>
        </div>

        <div className="bg-white border rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold mb-6 text-gray-800">Job Description</h2>
          <div className="prose max-w-none text-gray-600 leading-relaxed text-sm format-description" dangerouslySetInnerHTML={{ __html: job.description }}></div>
        </div>
      </div>
    </div>
  )
}

export default ApplyJob