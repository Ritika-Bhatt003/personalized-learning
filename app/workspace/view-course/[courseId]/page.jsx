import React from 'react'
import EditCourse from '../../edit-course/[courseId]/page';

function ViewCourse() {
  //const { courseId } = useParams();
  return (
    <div>
      <EditCourse ViewCourse={true}/>
    </div>
  )
}

export default ViewCourse
