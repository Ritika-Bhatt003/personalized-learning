import React from 'react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

function ChapterListSidebar() {
  return (
    <div className='w-80 bg-secondary h-screen p-5'>
        <h2 className='my-3 font-bold text-xl'>Chapters</h2>
      <Accordion type="single" collapsible>
  <AccordionItem value="item-1">
    <AccordionTrigger>Is it accessible?</AccordionTrigger>
    <AccordionContent>
      Yes. It adheres to the WAI-ARIA design pattern.
    </AccordionContent>
  </AccordionItem>
</Accordion>
    </div>
  )
}

export default ChapterListSidebar
