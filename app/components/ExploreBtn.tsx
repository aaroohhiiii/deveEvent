"use client" ;
// as a button neeed to be clicked it needs to be a client component
//use client shoudl be at the top strictly

import Image from 'next/image'
const ExploreBtn = () => {
  return (
    <button type='button' id = "explore-btn " className='mt-7 mx-auto' onClick={()=>console.log("click")}>
      <a href="#events">
      Explore
     <Image alt="arrow-down" height={24} width={24} src ="/icons/arrow-down.svg" />
     </a>
    </button>
  )
}

export default ExploreBtn