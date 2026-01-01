import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Book, PlayCircle, Settings, Check } from 'lucide-react';
import Image from 'next/image'
import Link from 'next/link';
import React from 'react'

function EnrollCourseCard({ course, enrollment }) {
  const courseJson = course?.courseJson?.course;
  const banner = course?.bannerImageUrl || course?.bannerImageURL || '';
  const chapters = course?.courseContent?.length || courseJson?.chapters?.length || 0;
  const enrolled = Boolean(enrollment);

  const calculatePerProgress = () => {
    const completed = Array.isArray(enrollment?.completedChapters)
      ? enrollment.completedChapters.length
      : 0;

    const total = course?.courseContent?.length || chapters || 0;
    if (!total) return 0;

    const percent = (completed / total) * 100;
    return Math.min(100, Math.round(percent));
  }

  return (
    <div>
      <article className="bg-white rounded-xl shadow overflow-hidden">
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

        <div className=''>
          <h2 className='flex justify-between text-sm text-primary'>Progress<span>{calculatePerProgress()}%</span></h2>
          <Progress value={calculatePerProgress()} />
          <Link href={'/workspace/view-course/'+course?.cid}>
            <Button className={'w-full mt-3'}><PlayCircle/>Continue Learning</Button>
          </Link>
        </div>
      </div>
    </article>
    </div>
  )
}

export default EnrollCourseCard
