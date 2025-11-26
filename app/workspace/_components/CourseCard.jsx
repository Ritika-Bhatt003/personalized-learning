import { Button } from '@/components/ui/button';
import { Book, LoaderCircle, PlayCircle, Settings, Check } from 'lucide-react';
import axios from 'axios';
import Image from 'next/image'
import Link from 'next/link';
import React, { useState } from 'react'
import { toast } from 'sonner';

function CourseCard({ course }) {
  // Support both casing forms: `bannerImageUrl` (client) and `bannerImageURL` (DB/schema)
  const banner = course?.bannerImageUrl || course?.bannerImageURL || '';
  const courseJson= course?.courseJson?.course;

  const chapters = course?.noOfChapters || courseJson?.noOfChapters || courseJson?.chapters?.length || 0;

  const [loading, setLoading]= useState(false);
  const [enrolled, setEnrolled] = useState(false);

  const onEnrollCourse = async () => {
    setLoading(true);
    try {
      const result = await axios.post('/api/enroll-course', {
        courseId: course?.cid,
      });
      console.log(result.data);
      // handle server response: API returns { resp: 'Already Enrolled' } when duplicate
      if (result?.data?.resp === 'Already Enrolled' || result?.data?.message === 'Already enrolled') {
        toast('Already enrolled', { icon: 'ℹ️' });
        setEnrolled(true);
      } else {
        toast.success('Enrolled!');
        setEnrolled(true);
      }
    } catch (e) {
      console.error('Enroll error', e);
      toast.error('Server Side Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <article className="bg-white rounded-xl shadow overflow-hidden">
      {/* Image area with fixed aspect ratio so grid items align (slightly shorter) */}
       <div className="w-full aspect-video relative bg-gray-100 rounded-t-lg overflow-hidden">
        {banner ? (
          <Image
            src={banner}
            alt={course?.name || 'Course banner'}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 33vw"
          />
        ) : (
          <div className="flex items-center justify-center w-full h-full text-gray-400">
            No image
          </div>
        )}
      </div>

      <div className="p-3 flex flex-col gap-3">
        <h2 className="text-lg font-bold text-gray-800 mb-1 truncate">{courseJson?.name || course?.name}</h2>
        <p className='text-sm text-gray-400 line-clamp-3'>{courseJson?.description || course?.description}</p>

        <div className='flex items-center justify-between mt-3'>
          <div className='flex items-center gap-2 text-sm text-gray-700'>
            <Book className='w-4 h-4'/>
            <span className='text-sm'>{chapters} Chapters</span>
          </div>

          {course?.courseContent?.length > 0 ? (
            enrolled ? (
              <Button disabled className="size-sm">
                <Check className="w-4 h-4 mr-2" /> Enrolled
              </Button>
            ) : (
              <Button
                className="size-sm"
                onClick={onEnrollCourse}
                disabled={loading}
              >
                {loading ? (
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <PlayCircle className="w-4 h-4 mr-2" />
                )}
                Enroll Course
              </Button>
            )
          ) :
          <Link href={"/workspace/edit-course/"+course?.cid}><Button size="sm" variant="outline"><Settings/>Generate Course</Button></Link>}
        </div>
      </div>
    </article>
  )
}

export default CourseCard
