'use client';

import { Button } from "@/components/ui/button";
import { UserButton, useUser } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Users, Zap, ArrowRight, Star } from "lucide-react";

export default function Home() {
  const { user, isLoaded } = useUser();

  return (
    <div className="min-h-screen bg-linear-to-b from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="flex justify-between items-center px-6 md:px-12 py-6 border-b border-slate-700">
        <div className="text-2xl font-bold text-white">LearnHub</div>
        <div className="flex items-center gap-4">
          {isLoaded && user ? (
            <>
              <Link href="/workspace">
                <Button className="bg-slate-700 hover:bg-slate-600 text-white border-slate-600">
                  Dashboard
                </Button>
              </Link>
              <UserButton />
            </>
          ) : (
            <>
              <Link href="/sign-in">
                <Button variant="outline" className="text-slate-300 border-slate-600 hover:bg-slate-700">
                  Sign In
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button className="bg-blue-600 hover:bg-blue-700">Get Started</Button>
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-6 md:px-12 py-20 md:py-32 text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
          Learn Anything, <span className="text-blue-500">Anytime, Anywhere</span>
        </h1>
        <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
          Access world-class courses and start your learning journey today. Master new skills with interactive lessons and expert instructors.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {isLoaded && user ? (
            <Link href="/workspace">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
                Explore Courses <ArrowRight className="ml-2" />
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/sign-up">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
                  Start Learning <ArrowRight className="ml-2" />
                </Button>
              </Link>
              <Link href="/sign-in">
                <Button size="lg" variant="outline" className="text-white border-slate-600 hover:bg-slate-700">
                  Sign In
                </Button>
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 md:px-12 py-20 bg-slate-800/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-16">Why Choose LearnHub?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-slate-700/50 p-8 rounded-lg border border-slate-600 hover:border-blue-500 transition">
              <div className="flex justify-center mb-4">
                <BookOpen className="w-12 h-12 text-blue-500" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3 text-center">Expert Courses</h3>
              <p className="text-slate-300 text-center">
                Learn from industry experts with carefully curated courses designed to help you master in-demand skills.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-slate-700/50 p-8 rounded-lg border border-slate-600 hover:border-blue-500 transition">
              <div className="flex justify-center mb-4">
                <Zap className="w-12 h-12 text-blue-500" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3 text-center">Learn at Your Pace</h3>
              <p className="text-slate-300 text-center">
                Access courses anytime and study at your own pace. No deadlines, just pure learning on your schedule.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-slate-700/50 p-8 rounded-lg border border-slate-600 hover:border-blue-500 transition">
              <div className="flex justify-center mb-4">
                <Users className="w-12 h-12 text-blue-500" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3 text-center">Community Support</h3>
              <p className="text-slate-300 text-center">
                Connect with thousands of learners, ask questions, and grow together in our supportive community.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="px-6 md:px-12 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-blue-500 mb-2">500+</div>
              <p className="text-slate-300">Courses Available</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-500 mb-2">100K+</div>
              <p className="text-slate-300">Active Learners</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-500 mb-2">95%</div>
              <p className="text-slate-300">Satisfaction Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="px-6 md:px-12 py-20 bg-slate-800/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-16">What Our Learners Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-slate-700/50 p-6 rounded-lg border border-slate-600">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                  ))}
                </div>
                <p className="text-slate-300 mb-4">
                  "LearnHub transformed my career! The courses are well-structured and the instructors are incredibly knowledgeable."
                </p>
                <p className="text-white font-semibold">Student {i}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 md:px-12 py-20 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to Start Learning?</h2>
        <p className="text-xl text-slate-300 mb-8">Join thousands of students and begin your learning journey today.</p>
        {isLoaded && !user && (
          <Link href="/sign-up">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
              Create Your Free Account <ArrowRight className="ml-2" />
            </Button>
          </Link>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-700 px-6 md:px-12 py-8 text-center text-slate-400">
        <p>&copy; 2026 LearnHub. All rights reserved.</p>
      </footer>
    </div>
  );
}
