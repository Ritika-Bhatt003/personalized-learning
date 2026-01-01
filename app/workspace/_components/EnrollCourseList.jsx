"use client"
import axios from 'axios'
import React, { useEffect, useState } from 'react'
import EnrollCourseCard from './EnrollCourseCard'

function EnrollCourseList() {

    const [enrolledCoursesList, setEnrolledCoursesList]= useState([]);

    useEffect(()=>{
        GetEnrolledCourse();
    },[])

    const GetEnrolledCourse= async ()=>{
        const result= await axios.get('/api/enroll-course');
        console.log(result.data)
        setEnrolledCoursesList(result.data);
    }
  return enrolledCoursesList?.length>0 && (
    <div className='mt-3'>
      <h2 className='font-bold text-xl'>Continue Learning your Courses</h2>
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4'>
      {enrolledCoursesList?.map((course, index)=>(
          <EnrollCourseCard
            course={course?.courses}
            enrollment={course?.enrollCourses}
            key={course?.courses?.cid || index}
          />
      ))}
      </div>
    </div>
  )
}

export default EnrollCourseList
