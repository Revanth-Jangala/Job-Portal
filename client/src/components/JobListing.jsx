import React, { useContext, useState, useEffect } from 'react'
import { AppContext } from '../context/AppContext'
import { assets, JobCategories, JobLocations } from '../assets/assets'
import JobCard from './JobCard'
import { getJobs } from '../services/api'

const JobListing = () => {
    const { isSearched, searchFilter, setSearchFilter } = useContext(AppContext)

    const [selectedCategories, setSelectedCategories] = useState([])
    const [selectedLocations, setSelectedLocations] = useState([])

    // Pagination and server-side data state
    const [jobs, setJobs] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const limit = 6;

    const handleCategoryChange = (category) => {
        setSelectedCategories(prev =>
            prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
        )
        setPage(1)
    }

    const handleLocationChange = (location) => {
        setSelectedLocations(prev =>
            prev.includes(location) ? prev.filter(l => l !== location) : [...prev, location]
        )
        setPage(1)
    }

    useEffect(() => {
        setPage(1)
    }, [searchFilter, isSearched])

    const fetchJobs = async () => {
        setLoading(true)
        setError(null)
        try {
            const params = { page, limit }

            if (isSearched && searchFilter.title) {
                params.search = searchFilter.title
            }

            let locationsToSearch = []
            if (isSearched && searchFilter.location) locationsToSearch.push(searchFilter.location)
            if (selectedLocations.length > 0) locationsToSearch = [...locationsToSearch, ...selectedLocations]

            if (locationsToSearch.length > 0) {
                params.location = locationsToSearch.join(',')
            }

            if (selectedCategories.length > 0) {
                params.level = selectedCategories.join(',')
            }

            const response = await getJobs(params)
            setJobs(response.data.jobs)
            setTotalPages(response.data.totalPages)
        } catch (err) {
            console.error('Failed to fetch filtered jobs', err)
            setError('Failed to load jobs. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchJobs()
    }, [isSearched, searchFilter, selectedCategories, selectedLocations, page])

    return (
        <div className='container 2xl:px-20 mx-auto flex flex-col lg:flex-row max-lg:space-y-8 py-8'>
            {/* sidebar */}
            <div className='w-full lg:w-1/4 bg-white px-4'>
                {/* Search Filter from hero component */}
                {
                    isSearched && (searchFilter.title !== "" || searchFilter.location !== "") && (
                        <>
                            <h3 className='font-medium text-lg mb-4'>Current Search</h3>
                            <div className='mb-4 text-gray-600'>
                                {searchFilter.title && (
                                    <span className='inline-flex item-center gap-2.5 bg-blue-50 border border-blue-200 px-4 py-1.5 rounded'>
                                        {searchFilter.title}
                                        <img onClick={e => setSearchFilter(prev => ({ ...prev, title: "" }))} className='cursor-pointer' src={assets.cross_icon} alt="" />

                                    </span>
                                )}
                                {searchFilter.location && (
                                    <span className='ml-2 inline-flex item-center gap-2.5 bg-red-50 border border-red-200 px-4 py-1.5 rounded mt-2 lg:mt-0'>
                                        {searchFilter.location}
                                        <img onClick={e => setSearchFilter(prev => ({ ...prev, location: "" }))} className='cursor-pointer' src={assets.cross_icon} alt="" />

                                    </span>
                                )}
                            </div>
                        </>
                    )
                }
                {/* category filter */}
                <div className='max-lg:hidden'>
                    <h4 className='font-medium text-lg py-4'>Search by categories</h4>
                    <ul className='space-y-4 text-gray-600'>
                        {
                            JobCategories.map((category, index) => (
                                <li className='flex gap-3 items-center' key={index}>
                                    <input
                                        className='scale-125'
                                        type="checkbox"
                                        onChange={() => handleCategoryChange(category)}
                                        checked={selectedCategories.includes(category)}
                                    />
                                    {category}
                                </li>
                            ))
                        }
                    </ul>
                </div>
                {/* Location filter */}
                <div className='max-lg:hidden'>
                    <h4 className='font-medium text-lg py-4 pt-14'>Search by Location</h4>
                    <ul className='space-y-4 text-gray-600'>
                        {
                            JobLocations.map((location, index) => (
                                <li className='flex gap-3 items-center' key={index}>
                                    <input
                                        className='scale-125'
                                        type="checkbox"
                                        onChange={() => handleLocationChange(location)}
                                        checked={selectedLocations.includes(location)}
                                    />
                                    {location}
                                </li>
                            ))
                        }
                    </ul>
                </div>
            </div>
            {/* Job Listings & Pagination */}
            <section className='w-full lg:w-3/4 text-gray-800 max-lg:px-4'>
                <h3 className='font-medium text-3xl py-2'>Latest jobs</h3>
                <p className='mb-8'>Get your desired job from top companies</p>
                {loading ? (
                    <div className="flex justify-center items-center h-48">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                ) : error ? (
                    <div className="text-center py-16 text-red-500">
                        <p className="text-lg font-medium">{error}</p>
                    </div>
                ) : (
                    <>
                        <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
                            {jobs.length > 0 ? (
                                jobs.map((job, index) => (
                                    <JobCard key={index} job={job} />
                                ))
                            ) : (
                                <p className="col-span-full text-center text-gray-500 mt-10 text-lg">No jobs matching your filters were found.</p>
                            )}
                        </div>

                        {/* Pagination UI */}
                        {totalPages > 0 && (
                            <div className="flex justify-center items-center mt-10 space-x-2">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className={`px-4 py-2 border rounded ${page === 1 ? 'text-gray-400 bg-gray-50' : 'text-blue-600 hover:bg-blue-50'}`}
                                >
                                    Previous
                                </button>

                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                                    <button
                                        key={pageNum}
                                        onClick={() => setPage(pageNum)}
                                        className={`w-10 h-10 border rounded flex items-center justify-center ${page === pageNum ? 'bg-blue-600 text-white border-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
                                    >
                                        {pageNum}
                                    </button>
                                ))}

                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className={`px-4 py-2 border rounded ${page === totalPages ? 'text-gray-400 bg-gray-50' : 'text-blue-600 hover:bg-blue-50'}`}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>
        </div>
    )
}

export default JobListing