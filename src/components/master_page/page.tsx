import { Card, CardBody, CardFooter, CardHeader, CircularProgress } from "@nextui-org/react"

import { CheckCircle, Circle } from "lucide-react"
import { Dispatch, SetStateAction } from "react"

export default function MasterPage({ setSection }:{setSection : Dispatch<SetStateAction<string>>}) {
    const assessments = [{
        id: '1',
        title: 'JavaScript Basics',
        description: 'Test your knowledge of JavaScript fundamentals',
        completed: true,
      },
      {
        id: '2',
        title: 'React Fundamentals',
        description: 'Assess your understanding of React core concepts',
        completed: false,
      },
      {
        id: '3',
        title: 'CSS and Styling',
        description: 'Evaluate your CSS and web design skills',
        completed: true,
      },
      {
        id: '4',
        title: 'Backend Development',
        description: 'Test your backend development knowledge',
        completed: false,
      },
      {
        id: '5',
        title: 'Data Structures and Algorithms',
        description: 'Assess your problem-solving skills',
        completed: false,
      }]
    return <>
        <main className="flex-grow flex h-full flex-col justify-center items-center p-4">
            <div className=" w-[100%] lg:w-[60%]  h-full bg-white rounded-lg shadow-lg p-4 flex flex-col justify-between items-center">
                <div className='w-full'>
                    <CircularProgress
                        aria-label="Loading..."
                        color="warning"
                        showValueLabel={true}
                        size="lg"
                        value={20}
                    />

                    <h2 className="text-2xl font-semibold mb-4">All Assessments</h2>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {assessments.map((assessment) => (
                            <div key={assessment.id}>
                                <Card className="hover:shadow-lg transition-shadow duration-200">
                                    <CardBody>
                                        <CardHeader className="flex items-center justify-between">
                                            {assessment.title}
                                            {assessment.completed ? (
                                                <CheckCircle className="text-green-500" />
                                            ) : (
                                                <Circle className="text-gray-300" />
                                            )}
                                        </CardHeader>
                                        <CardFooter>{assessment.description}</CardFooter>
                                    </CardBody>
                                </Card>
                            </div>
                        ))}
                    </div>

                </div>

            </div>

            <button
                className={`bg-blue-500 text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 mt-4 ${(false) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-600'
                    }`}
                onClick={() => { setSection("RS") }}
            // disabled={isNextDisabled}
            >
                Test
            </button>
        </main>
    </>
}