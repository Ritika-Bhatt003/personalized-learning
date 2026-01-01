"use client"

import AppHeader from '@/app/workspace/_components/AppHeader'
import React, { useEffect, useState } from 'react'
import axios from 'axios'
import ChapterListSidebar from '../_components/ChapterListSidebar'
import ChapterContent from '../_components/ChapterContent'
import { useParams } from 'next/navigation';

function Course() {
  const { courseId } = useParams();  
  const [courseInfo, setCourseInfo]= useState();            
  useEffect(()=>{
        if (courseId) GetEnrolledCourseById();
    },[courseId])

    const GetEnrolledCourseById= async ()=>{
        const result= await axios.get('/api/enroll-course?courseId='+courseId);
        console.log(result.data)
        setCourseInfo(result.data);
    }

    const handleCompletionChange = (updated)=>{
      setCourseInfo((prev)=>{
        if(!prev) return prev;

        if(Array.isArray(prev.enrollCourses)){
          const first = prev.enrollCourses[0] ? {...prev.enrollCourses[0]} : {completedChapters: []};
          first.completedChapters = updated;
          return {...prev, enrollCourses: [first]};
        }

        const enroll = prev.enrollCourses ? {...prev.enrollCourses} : {completedChapters: []};
        enroll.completedChapters = updated;
        return {...prev, enrollCourses: enroll};
      })
    }
  return (
    <div>
      <AppHeader hideSidebar={true}/>
      <div className='flex gap-10'>
        <ChapterListSidebar courseInfo={courseInfo}/>
        <ChapterContent courseInfo={courseInfo} refreshData={() => GetEnrolledCourseById()} onCompletionChange={handleCompletionChange} />
      </div>
    </div>
  )
}

export default Course
