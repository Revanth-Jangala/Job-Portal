import React, { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import { useUser } from '@clerk/clerk-react'
import { getApplications } from '../services/api'
import { toast } from 'react-toastify'

const Applications = () => {
  const { user } = useUser()
  const [jobsApplied, setJobsApplied] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchApplications = async () => {
      if (!user) {
        setLoading(false)
        return
      }
      try {
        setLoading(true)
        const response = await getApplications({ userId: user.id })
        const formattedJobs = response.data.map(app => ({
          company: app.jobId?.company || 'Unknown Company',
          title: app.jobId?.title || 'Unknown Job',
          location: app.jobId?.location || '—',
          date: new Date(app.createdAt).toLocaleDateString(),
          status: app.status,
          logo: 'https://cdn-icons-png.flaticon.com/512/3063/3063223.png'
        }))
        setJobsApplied(formattedJobs)
      } catch (error) {
        console.error("Error fetching applications:", error)
        setError("Failed to load your applications. Please try again.")
        toast.error('Failed to load your applications.')
      } finally {
        setLoading(false)
      }
    }
    fetchApplications()
  }, [user])

  return (
    <div>
      <Navbar />
      <div className="container px-4 2xl:px-20 mx-auto py-8">
        <h1 className="text-2xl font-semibold mb-6 text-gray-800">Your Applications</h1>
        <div className="border rounded-lg shadow-sm overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : !user ? (
            <div className="p-8 text-center text-gray-500">Please log in to view your applications.</div>
          ) : error ? (
            <div className="p-8 text-center text-red-500">{error}</div>
          ) : jobsApplied.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <p className="text-lg font-medium">You haven't applied to any jobs yet.</p>
              <p className="text-sm mt-2">Browse jobs and apply to get started!</p>
            </div>
          ) : (
            <table className="w-full text-left min-w-max border-collapse">
              <thead className="bg-gray-50 border-b text-gray-600 text-sm">
                <tr>
                  <th className="px-6 py-4 font-medium">Company</th>
                  <th className="px-6 py-4 font-medium">Job Title</th>
                  <th className="px-6 py-4 font-medium">Location</th>
                  <th className="px-6 py-4 font-medium">Date Applied</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="text-gray-700 text-sm">
                {jobsApplied.map((app, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={app.logo} alt={app.company} className="h-8 w-8 object-contain" />
                        <span className="font-medium text-gray-800">{app.company}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-blue-600 font-medium">{app.title}</td>
                    <td className="px-6 py-4">{app.location}</td>
                    <td className="px-6 py-4">{app.date}</td>
                    <td className="px-6 py-4">
                      <span className={`px-4 py-1.5 rounded-full text-xs font-semibold inline-block ${app.status === 'Accepted' ? 'bg-green-100 text-green-700 border border-green-200' :
                          app.status === 'Rejected' ? 'bg-red-100 text-red-700 border border-red-200' :
                            'bg-blue-100 text-blue-700 border border-blue-200'
                        }`}>
                        {app.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

export default Applications