"use client";

import { Button } from "@/components/ui/button";
import { Book, Clock, TrendingUp, Settings, PlayCircle } from "lucide-react";
import Link from 'next/link';
import Image from "next/image";
import React, { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

function CourseInfo({ course, ViewCourse}) {
  const [loading, setLoading] = useState(false);
  const router= useRouter();
  const courseLayout = course?.courseJson?.course;

  const GenerateCourseContent = async () => {
    setLoading(true);
    try {
      const result = await axios.post("/api/generate-course-content", {
        courseJson: courseLayout,
        courseTitle: course?.name,
        courseId: course?.cid,
      });
      console.log(result.data);
      router.replace('/workspace');
      toast.success("Course content generated successfully!");
    } catch (error) {
      console.log(error);
      toast.error("Server Side Error, Try Again!")
    }
    setLoading(false);
  };

  return (
    <div className="md:flex gap-5 justify-between p-5 rounded-2xl shadow">
      <div className="flex flex-col gap-3">
        <h2 className="font-bold text-3xl">{courseLayout?.name}</h2>
        <p className="line-clamp-2 text-gray-500">{courseLayout?.description}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="flex items-center gap-5 p-3 rounded-lg shadow">
            <Clock className="text-[#4C82F7]" />
            <section>
              <h2 className="font-bold">Duration</h2>
              <h2>2 hr</h2>
            </section>
          </div>

          <div className="flex items-center gap-5 p-3 rounded-lg shadow">
            <Book className="text-[#3CCF91]" />
            <section>
              <h2 className="font-bold">Chapters</h2>
              <h2>2 hr</h2>
            </section>
          </div>

          <div className="flex items-center gap-5 p-3 rounded-lg shadow">
            <TrendingUp className="text-[#FF6B6B]" />
            <section>
              <h2 className="font-bold">Difficulty Level</h2>
              <h2>{course?.level}</h2>
            </section>
          </div>
        </div>
        {!ViewCourse ? (
          <Button
            onClick={GenerateCourseContent}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-900 text-white hover:bg-slate-800 rounded-lg"
          >
            {loading ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Loading...
              </>
            ) : (
              <>
                <Settings className="w-4 h-4" />
                Generate Content
              </>
            )}
          </Button>
        ) : (
          <Link href={`/workspace/course/${course?.cid}`}>
            :<Link href={'/course/'+course?.cid}><Button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-900 text-white hover:bg-slate-800 rounded-lg">
              <PlayCircle className="w-4 h-4"/> Continue Learning
            </Button></Link>
          </Link>
        )}
      </div>

      {course?.bannerImageURL ? (
        <Image
          src={course.bannerImageURL}
          alt="banner image"
          width={400}
          height={400}
          className="w-full mt-5 md:mt-0 h-60 object-cover aspect-auto rounded-md"
        />
      ) : (
        <div className="w-full h-60 bg-gray-100 flex items-center justify-center rounded-2xl">
          <span className="text-sm text-gray-400">No banner image</span>
        </div>
      )}
    </div>
  );
}

export default CourseInfo;
