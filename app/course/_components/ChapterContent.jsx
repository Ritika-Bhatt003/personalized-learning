'use client';

import { Button } from '@/components/ui/button';
import { SelectedChapterIndexContext } from '@/context/SelectedChapterIndexContext';
import { CheckCircle, X } from 'lucide-react';
import { useParams } from 'next/navigation';
import React, { useContext, useEffect, useState } from 'react';
import YouTube from 'react-youtube';
import { toast } from 'sonner';
import axios from 'axios';

function ChapterContent({ courseInfo, refreshData, onCompletionChange }) {
  const courseId = useParams();

  const ctx = useContext(SelectedChapterIndexContext);
  const selectedChapterIndex =
    ctx && typeof ctx.selectedChapterIndex === 'number'
      ? ctx.selectedChapterIndex
      : 0;

  const courseObj = courseInfo?.courses || courseInfo?.course || courseInfo || {};
  const courseContent = courseObj?.courseContent || [];

  const enrollCoursesData = courseInfo?.enrollCourses;
  const enrollCourse = Array.isArray(enrollCoursesData)
    ? enrollCoursesData?.[0] || null
    : enrollCoursesData || null;

  const safeIndex =
    Array.isArray(courseContent) && courseContent.length > 0
      ? Math.min(Math.max(0, selectedChapterIndex), courseContent.length - 1)
      : -1;

  const chapter = safeIndex >= 0 ? courseContent[safeIndex] : undefined;

  /* ===============================
     ✅ LOCAL STATE (FIX)
  =============================== */
  const [localCompleted, setLocalCompleted] = useState([]);
    const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setLocalCompleted(enrollCourse?.completedChapters || []);
  }, [enrollCourse]);

  const isChapterCompleted = localCompleted.includes(selectedChapterIndex);

  /* ===============================
     ACTIONS
  =============================== */
  const markChapterCompleted = async () => {
    if (isChapterCompleted || isUpdating) return;

    const prev = [...localCompleted];
    const updated = [...prev, selectedChapterIndex];
    setIsUpdating(true);
    setLocalCompleted(updated); // 🔥 instant UI update
    onCompletionChange?.(updated);

    try {
      await axios.put('/api/enroll-course', {
        courseId: courseId.courseId,
        completedChapter: updated,
      });

      refreshData();
      toast.success('Chapter marked as completed');
    } catch (error) {
      toast.error('Something went wrong');
      setLocalCompleted(prev); // rollback
      onCompletionChange?.(prev);
    } finally {
      setIsUpdating(false);
    }
  };

  const markChapterIncomplete = async () => {
    if (isUpdating) return;

    const prev = [...localCompleted];
    const updated = prev.filter((i) => i !== selectedChapterIndex);
    setIsUpdating(true);
    setLocalCompleted(updated); // 🔥 instant UI update
    onCompletionChange?.(updated);

    try {
      await axios.put('/api/enroll-course', {
        courseId: courseId.courseId,
        completedChapter: updated,
      });

      refreshData();
      toast.success('Chapter marked as incomplete');
    } catch (error) {
      toast.error('Something went wrong');
      setLocalCompleted(prev); // rollback
      onCompletionChange?.(prev);
    } finally {
      setIsUpdating(false);
    }
  };

  const videoData = courseContent?.[safeIndex]?.youtubeVideo;

  /* ===============================
     HELPERS
  =============================== */
  const stripLeadingTitle = (title = '', content = '') => {
    if (!title || !content) return content || '';
    const regex = new RegExp(
      '^' +
        title
          .trim()
          .toLowerCase()
          .replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
        '[\\s:\\-–—]*',
      'i'
    );
    return content.trim().replace(regex, '').trim();
  };

  const stripHtml = (html = '') =>
    String(html).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();

  /* ===============================
     UI
  =============================== */
  return (
    <div className="p-10">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">
          {chapter?.courseData?.chapterName ||
            (courseContent?.length
              ? `Chapter ${safeIndex + 1}`
              : 'No chapter selected')}
        </h2>

        {!isChapterCompleted ? (
          <Button onClick={markChapterCompleted} disabled={isUpdating}>
            <CheckCircle className="mr-2" />
            {isUpdating ? 'Marking...' : 'Mark as Completed'}
          </Button>
        ) : (
          <Button variant="outline" onClick={markChapterIncomplete} disabled={isUpdating}>
            <X className="mr-2" />
            {isUpdating ? 'Updating...' : 'Mark incomplete'}
          </Button>
        )}
      </div>

      <h2 className="my-2 font-bold text-lg">Related Videos</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {videoData?.map((video, index) => (
          <div key={index}>
            <YouTube
              videoId={video?.videoId}
              opts={{ height: '250', width: '400' }}
            />
          </div>
        ))}
      </div>

      <div className="mt-4 prose max-w-none">
        {chapter?.courseData?.topics?.length > 0 ? (
          chapter.courseData.topics.map((t, i) => {
            const title = t?.topic || `Topic ${i + 1}`;
            const content = stripHtml(
              stripLeadingTitle(title, t?.content || '')
            );

            return (
              <section key={i} className="mb-6">
                <h3 className="text-lg font-semibold mb-2">{title}</h3>
                <p className="text-gray-700 whitespace-pre-line">{content}</p>
              </section>
            );
          })
        ) : (
          <p>No content available</p>
        )}
      </div>
    </div>
  );
}

export default ChapterContent;
