"use client"

import { SelectedChapterIndexContext } from '@/context/SelectedChapterIndexContext';
import { UserDetailContext } from '@/context/UserDetailContext';
import { useUser } from '@clerk/nextjs';
import axios from 'axios'
import React, { use, useEffect, useState } from 'react'

function Provider({children}) {
    const {user}= useUser();
    const [userDetail, setUserDetail]= useState();
    const [selectedChapterIndex, setSelectedChapterIndex] = useState(0);
    useEffect(()=>{
      if (user && user.primaryEmailAddress?.emailAddress) {
        CreateNewUser();
      }
    },[user]);
    const CreateNewUser= async()=>{
      try {
        const email = user?.primaryEmailAddress?.emailAddress;
        if (!email) {
          console.warn('CreateNewUser: no email available on user');
          return;
        }

        const result = await axios.post('/api/user', {
          name: user?.fullName,
          email,
        });
        console.log('CreateNewUser response:', result.data);
        setUserDetail(result.data);
      } catch (err) {
        console.error('CreateNewUser error', err?.response?.data ?? err);
      }
    }
  return (
    <UserDetailContext.Provider value={{userDetail, setUserDetail}}>
    <SelectedChapterIndexContext.Provider value={{selectedChapterIndex, setSelectedChapterIndex}}>
    <div>{children}</div>
    </SelectedChapterIndexContext.Provider>
    </UserDetailContext.Provider>
  )
}

export default Provider
