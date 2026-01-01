import React, { useContext } from 'react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { SelectedChapterIndexContext } from '@/context/SelectedChapterIndexContext';

function ChapterListSidebar({courseInfo}) {
  const course= courseInfo?.courses;

  const enrollCoursesData = courseInfo?.enrollCourses;
  const enrollCourse = Array.isArray(enrollCoursesData)
    ? enrollCoursesData?.[0]
    : enrollCoursesData;

  const courseContent= courseInfo?.courses?.courseContent;
  const {selectedChapterIndex, setSelectedChapterIndex} = useContext(SelectedChapterIndexContext);
  let completedChapter= enrollCourse?.completedChapters ?? [];
  return (
    <div className='w-160 bg-secondary h-screen p-5'>
        <h2 className='my-3 font-bold text-xl'>Chapters ({courseContent?.length})</h2>
      <Accordion type="single" collapsible>
        {courseContent?.map((chapter, index)=>(
          <AccordionItem value={chapter?.courseData?.chapterName || `chapter-${index}`} key={index}
          onClick={()=>setSelectedChapterIndex(index)}>

    <AccordionTrigger className={`text-lg font-medium px-5
      ${completedChapter.includes(index) ? 'bg-green-100 text-green-800' : ''}`}>
      
      . {chapter?.courseData?.chapterName || `Untitled Chapter`}</AccordionTrigger>
    <AccordionContent asChild>
      <div>
        {chapter?.courseData?.topics.map((topic, index_)=>(
          <h2 key={index_} 
          className={`p-3  my-1 rounded-lg
            ${completedChapter.includes(index) ? 'bg-green-100 text-green-800' : 'bg-white'}`}>{topic?.topic}</h2>
        ))}
      </div>
    </AccordionContent>
  </AccordionItem>
        ))}
</Accordion>
    </div>
  )
}

export default ChapterListSidebar
