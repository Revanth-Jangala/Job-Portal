import { createContext, useState, useEffect } from "react";
import { getJobs } from "../services/api";

export const AppContext = createContext()

export const AppContextProvider = (props) => {

    const [searchFilter, setSearchFilter] = useState({
        title: '',
        location: ''
    })

    const [isSearched, setIsSearched] = useState(false)
    const [jobsData, setJobsData] = useState([])
    const [loadingJobs, setLoadingJobs] = useState(true)

    const fetchJobs = async () => {
        try {
            const response = await getJobs();
            setJobsData(response.data.jobs || []);
            setLoadingJobs(false);
        } catch (error) {
            console.error('Error fetching jobs:', error);
            setLoadingJobs(false);
        }
    }

    useEffect(() => {
        fetchJobs();
    }, [])

    const value = {
        searchFilter, setSearchFilter,
        isSearched, setIsSearched,
        jobsData, setJobsData,
        loadingJobs
    }
    return (<AppContext.Provider value={value}>
        {props.children}
    </AppContext.Provider>)
}