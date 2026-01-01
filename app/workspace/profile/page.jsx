import { UserProfile } from '@clerk/nextjs'
import React from 'react'

function Profile() {
  return (
    <div>
      <h2 className='font-bold mb-7 text-3xl'>Manage your Profile</h2>
      <UserProfile routing="hash" />
    </div>
  )
}

export default Profile
