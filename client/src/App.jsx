import React from 'react'
import { Route, Routes } from 'react-router-dom'
import ApplyJob from './pages/ApplyJob'
import Applications from "./pages/Applications"
import Dashboard from "./pages/Recruiter/Dashboard"
import ManageJobs from "./pages/Recruiter/ManageJobs"
import ViewApplications from "./pages/Recruiter/ViewApplications"
import PostJob from "./pages/Recruiter/PostJob"
import Home from './pages/home'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const App = () => {
  return (
    <div>
      <ToastContainer />
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/apply-job/:id' element={<ApplyJob />} />
        <Route path='/applications' element={<Applications />} />
        <Route path='/recruiter' element={<Dashboard />} />
        <Route path='/recruiter/dashboard' element={<Dashboard />} />
        <Route path='/recruiter/jobs' element={<ManageJobs />} />
        <Route path='/recruiter/post-job' element={<PostJob />} />
        <Route path='/recruiter/applications/:jobId' element={<ViewApplications />} />
      </Routes>
    </div>
  )
}

export default App
