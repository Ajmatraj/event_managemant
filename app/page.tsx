'use client'
import Categories from '@/components/home/Categories'
import FeaturedEvents from '@/components/home/FeaturedEvents'
import Herosection from '@/components/home/Herosection'
import UpcomingEvents from '@/components/home/UpcomingEvents'
import React from 'react'


const page = () => {
  return (
    <>
    <Herosection/>
     <Categories />
      <FeaturedEvents />
      <UpcomingEvents />
    </>
  )
}

export default page
